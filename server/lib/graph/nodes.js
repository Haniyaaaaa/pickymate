import {
  runGeneralAgent,
  runOrderAgent,
  runPaymentAgent,
  runLocationAgent,
  getRouteForSession,
} from "./orderFlow.js";
import { polishReply } from "./llm.js";

export async function supervisorNode(state) {
  const agent = getRouteForSession(state.phone);
  console.log("[graph] supervisor →", agent, "for", state.phone);
  return { agent };
}

function lang(state) {
  return state.languageCode || state.user?.language_preference || "ur";
}

export async function orderNode(state) {
  const draft = await runOrderAgent(state.user, state.input, state.phone, state.message);
  const reply = draft || (await runGeneralAgent(state.user, state.input, state.phone, state.message));
  return { reply: await polishReply(reply, lang(state)) };
}

export async function paymentNode(state) {
  const reply = await runPaymentAgent(state.user, state.input, state.phone, state.message);
  return { reply: await polishReply(reply, lang(state)) };
}

export async function locationNode(state) {
  const reply = await runLocationAgent(state.user, state.input, state.phone, state.message);
  return { reply: await polishReply(reply, lang(state)) };
}

export async function generalNode(state) {
  const reply = await runGeneralAgent(state.user, state.input, state.phone, state.message);
  return { reply: await polishReply(reply, lang(state)) };
}

export function routeToAgent(state) {
  return state.agent || "general";
}
