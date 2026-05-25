/**
 * PickyPal LangGraph — multi-agent order flow with language runtime + message history.
 */
import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import {
  supervisorNode,
  orderNode,
  paymentNode,
  locationNode,
  generalNode,
  routeToAgent,
} from "./nodes.js";
import { isLlmEnabled } from "./llm.js";
import { runGeneralAgent } from "./orderFlow.js";
import { interpretUserMessage, applyNluToText } from "./nlu.js";
import { normalizeIncoming } from "../messageInput.js";
import {
  detectLanguage,
  shouldSkipDetect,
  getEffectiveLanguage,
} from "../languageDetect.js";
import {
  ensureRuntime,
  reinitializeRuntime,
  appendRuntimeMessage,
  getRuntimeHistory,
} from "./runtime.js";
import { updateUserLanguage } from "../supabase.js";
import { LANGUAGE_CODES } from "../languages.js";

const GraphState = Annotation.Root({
  phone: Annotation(),
  user: Annotation(),
  input: Annotation(),
  message: Annotation({ default: () => null }),
  agent: Annotation({ default: () => "general" }),
  reply: Annotation({ default: () => "" }),
  languageCode: Annotation({ default: () => "ur" }),
  messageHistory: Annotation({ default: () => [] }),
  graphEpoch: Annotation({ default: () => 0 }),
});

let compiledGraph = null;

function buildGraph() {
  const workflow = new StateGraph(GraphState)
    .addNode("supervisor", supervisorNode)
    .addNode("order", orderNode)
    .addNode("payment", paymentNode)
    .addNode("location", locationNode)
    .addNode("general", generalNode)
    .addEdge(START, "supervisor")
    .addConditionalEdges("supervisor", routeToAgent, {
      order: "order",
      payment: "payment",
      location: "location",
      general: "general",
    })
    .addEdge("order", END)
    .addEdge("payment", END)
    .addEdge("location", END)
    .addEdge("general", END);

  return workflow.compile();
}

function getGraph() {
  if (!compiledGraph) compiledGraph = buildGraph();
  return compiledGraph;
}

async function resolveOrderLanguage(user, text, phone, dbMessages) {
  const locked = user.language_preference;
  let runtime = ensureRuntime(phone, locked, dbMessages);
  let languageCode = locked;

  if (!shouldSkipDetect(text, locked)) {
    const detection = await detectLanguage(text, {
      step: "order",
      lockedCode: locked,
      recentMessages: runtime.recentMessages,
    });

    if (
      detection.code !== "unknown" &&
      detection.confidence === "high" &&
      LANGUAGE_CODES.has(detection.code) &&
      detection.code !== locked
    ) {
      const updated = await updateUserLanguage(user.id, detection.code);
      user = updated;
      languageCode = detection.code;
      runtime = reinitializeRuntime(phone, languageCode, dbMessages);
    }
  }

  return { user, languageCode, runtime, messageHistory: getRuntimeHistory(phone, 6) };
}

async function prepareInput(rawInput, user, phone, languageCode, messageHistory) {
  const message = normalizeIncoming(rawInput);
  let text = message.text;

  if (isLlmEnabled() && text && !message.location) {
    const nlu = await interpretUserMessage(text, user, phone, {
      languageCode,
      messageHistory,
    });
    text = applyNluToText(text, nlu);
  }

  return { text, message: { ...message, text } };
}

export async function runOrderGraph(user, rawInput, phone, dbMessages = []) {
  const message = normalizeIncoming(rawInput);
  const text = message.text || "";

  const { user: resolvedUser, languageCode, runtime, messageHistory } =
    await resolveOrderLanguage(user, text, phone, dbMessages);

  if (text) {
    appendRuntimeMessage(phone, "user", text, languageCode);
  }

  const { text: preparedText, message: preparedMessage } = await prepareInput(
    rawInput,
    resolvedUser,
    phone,
    languageCode,
    messageHistory
  );

  if (!isLlmEnabled()) {
    console.warn("[graph] OPENAI_API_KEY missing — using deterministic flow only");
    const reply = await runGeneralAgent(resolvedUser, preparedText, phone, preparedMessage);
    appendRuntimeMessage(phone, "assistant", reply, languageCode);
    return { reply, user: resolvedUser, languageCode };
  }

  const graph = getGraph();
  const result = await graph.invoke({
    phone,
    user: resolvedUser,
    input: preparedText,
    message: preparedMessage,
    languageCode,
    messageHistory,
    graphEpoch: runtime.epoch,
  });

  const reply = result.reply || "Kuch masla ho gaya — dubara try karein.";
  appendRuntimeMessage(phone, "assistant", reply, languageCode);

  return { reply, user: resolvedUser, languageCode };
}

export { createSupabaseTools } from "./tools.js";
export { isLlmEnabled } from "./llm.js";
export { reinitializeRuntime, ensureRuntime, getRuntimeHistory } from "./runtime.js";
