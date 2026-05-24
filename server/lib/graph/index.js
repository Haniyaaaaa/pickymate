/**
 * PickyPal LangGraph — multi-agent order flow
 *
 * supervisor → order | payment | location | general
 * Each agent uses Supabase tools (via orderFlow) for real data.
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

const GraphState = Annotation.Root({
  phone: Annotation(),
  user: Annotation(),
  input: Annotation(),
  message: Annotation({ default: () => null }),
  agent: Annotation({ default: () => "general" }),
  reply: Annotation({ default: () => "" }),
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

async function prepareInput(rawInput, user, phone) {
  const message = normalizeIncoming(rawInput);
  let text = message.text;

  if (isLlmEnabled() && text && !message.location) {
    const nlu = await interpretUserMessage(text, user, phone);
    text = applyNluToText(text, nlu);
  }

  return { text, message: { ...message, text } };
}

export async function runOrderGraph(user, rawInput, phone) {
  const { text, message } = await prepareInput(rawInput, user, phone);

  if (!isLlmEnabled()) {
    console.warn("[graph] OPENAI_API_KEY missing — using deterministic flow only");
    return runGeneralAgent(user, text, phone, message);
  }

  const graph = getGraph();
  const result = await graph.invoke({
    phone,
    user,
    input: text,
    message,
  });

  return result.reply || "Kuch masla ho gaya — dubara try karein.";
}

export { createSupabaseTools } from "./tools.js";
export { isLlmEnabled } from "./llm.js";
