/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Conversation Manual — "How to talk with me"
 */

import type { ModeConfig } from "../schemaTypes";
import { pairedChoice } from "./sharedOptions";

export const TALK_MODE: ModeConfig = {
    id: "talk",
    name: "Before we talk",
    label: "How to talk with me",
    description: "Prepare a calmer conversation around what keeps getting missed.",
    theme: "talk",
    sections: [
      { id: "preparation", title: "Why I’d like to talk", description: "What this conversation is for." },
      { id: "perspective", title: "How I see it", description: "What each person may be carrying." },
      { id: "message", title: "Message", description: "Facts, feelings, needs, and requests." },
      { id: "safety", title: "What helps us keep talking", description: "How to keep the conversation usable." },
      { id: "followup", title: "After we talk", description: "What happens after the talk." },
    ],
    questions: [
      { id: "T_M_01", mode: "talk", sectionId: "preparation", depth: "mvp", priority: 1, dimension: "Goal", type: "text", label: "What is your single most important goal for this conversation?", defaultVisibility: "share", manualTemplate: "My main goal for this conversation is {answer}." },
      { id: "T_M_02", mode: "talk", sectionId: "perspective", depth: "mvp", priority: 5, dimension: "Empathy", type: "textarea", label: "Which of their concerns makes the most sense to you?", defaultVisibility: "private", manualTemplate: "A concern I understand\n{answer}" },
      { id: "T_M_03", mode: "talk", sectionId: "message", depth: "mvp", priority: 2, dimension: "Observation", type: "textarea", label: "What are the exact facts of what happened, without adding judgment?", defaultVisibility: "private", manualTemplate: "What I noticed\n{answer}" },
      { id: "T_M_04", mode: "talk", sectionId: "message", depth: "mvp", priority: 3, dimension: "Feeling", type: "text", label: "What did those facts bring up for you?", defaultVisibility: "private", manualTemplate: "How I feel\n{answer}" },
      { id: "T_M_05", mode: "talk", sectionId: "message", depth: "mvp", priority: 4, dimension: "Need", type: "text", label: "What need or value is underneath your reaction?", defaultVisibility: "private", manualTemplate: "What I need\n{answer}" },
      { id: "T_M_06", mode: "talk", sectionId: "message", depth: "mvp", priority: 6, dimension: "Request", type: "textarea", label: "What would you like them to do?", defaultVisibility: "share", manualTemplate: "What I’m asking for\n{answer}" },
      { id: "T_M_07", mode: "talk", sectionId: "safety", depth: "mvp", priority: 7, dimension: "Misread patterns", type: "text", label: "What is the worst way they could misread your intent?", defaultVisibility: "private", manualTemplate: "What could be misunderstood\n{answer}" },
      { id: "T_M_08", mode: "talk", sectionId: "safety", depth: "mvp", priority: 8, dimension: "De-escalation", type: "textarea", label: "If the other person becomes defensive, what will you do to make the conversation safer?", defaultVisibility: "private", manualTemplate: "What might help us slow down\n{answer}" },
      { id: "T_M_09", mode: "talk", sectionId: "perspective", depth: "mvp", priority: 9, dimension: "Accountability", type: "textarea", label: "What is your own part in this situation?", defaultVisibility: "private", manualTemplate: "My part in this\n{answer}" },
      { id: "T_M_10", mode: "talk", sectionId: "safety", depth: "mvp", priority: 10, dimension: "Boundaries", type: "textarea", label: "If your request is not accepted, what boundary or next step would you choose?", defaultVisibility: "private", manualTemplate: "Where I draw the line\n{answer}" },
      { id: "T_M_11", mode: "talk", sectionId: "preparation", depth: "mvp", priority: 11, dimension: "Timing", type: "text", label: "When and where is the best time to have this conversation?", defaultVisibility: "share", manualTemplate: "A good time to talk\n{answer}" },
      { id: "T_M_12", mode: "talk", sectionId: "followup", depth: "mvp", priority: 12, dimension: "Follow-up", type: "text", label: "How will you follow up after the conversation ends?", defaultVisibility: "share", manualTemplate: "How I’ll follow up\n{answer}" },
      { id: "T_D_01", mode: "talk", sectionId: "perspective", depth: "deep", dimension: "Story check", type: "textarea", label: "What story are you telling yourself about their motives?", defaultVisibility: "private", manualTemplate: "The story I’m telling myself\n{answer}" },
      { id: "T_D_02", mode: "talk", sectionId: "preparation", depth: "deep", dimension: "Shared purpose", type: "text", label: "What shared goal do you both care about?", defaultVisibility: "share", manualTemplate: "A goal we share\n{answer}" },
      { id: "T_D_03", mode: "talk", sectionId: "perspective", depth: "deep", dimension: "Pressure", type: "textarea", label: "What pressure might they be under that you may not be seeing?", defaultVisibility: "private", manualTemplate: "Pressure they may be under\n{answer}" },
      { id: "T_D_04", mode: "talk", sectionId: "safety", depth: "deep", dimension: "Readiness", type: "text", label: "What does your body or attention tell you about your readiness right now?", defaultVisibility: "private", manualTemplate: "How ready I feel\n{answer}" },
      { id: "T_D_05", mode: "talk", sectionId: "preparation", depth: "deep", dimension: "Scope", type: "pairedChoice", label: "Is this mostly a single event or a recurring pattern?", defaultVisibility: "share", ...pairedChoice(
        ["A single event", "This conversation is about a single event"],
        ["A recurring pattern", "This conversation is about a recurring pattern"],
        "I want to discuss one event and the pattern behind it",
        "This conversation is about something beyond a single event or a recurring pattern"
      ) },
      { id: "T_D_06", mode: "talk", sectionId: "message", depth: "deep", dimension: "Tone", type: "text", label: "What tone do you want to bring into the conversation?", defaultVisibility: "share", manualTemplate: "The tone I’d like to use\n{answer}" },
      { id: "T_D_07", mode: "talk", sectionId: "perspective", depth: "deep", dimension: "Listening", type: "textarea", label: "What questions will you ask to understand their side?", defaultVisibility: "private", manualTemplate: "What I can ask\n{answer}" },
      { id: "T_D_08", mode: "talk", sectionId: "safety", depth: "deep", dimension: "Strong emotion", type: "textarea", label: "If strong emotion appears, what immediate response would help you stay respectful?", defaultVisibility: "private", manualTemplate: "How I’ll handle strong feelings\n{answer}" },
      { id: "T_D_09", mode: "talk", sectionId: "followup", depth: "deep", dimension: "Negotiation", type: "text", label: "What are you willing to be flexible about?", defaultVisibility: "private", manualTemplate: "Where I can be flexible\n{answer}" },
      { id: "T_D_10", mode: "talk", sectionId: "safety", depth: "deep", dimension: "Non-negotiable", type: "text", label: "What are you not willing to negotiate?", defaultVisibility: "private", manualTemplate: "What I can’t negotiate\n{answer}" },
      { id: "T_D_11", mode: "talk", sectionId: "message", depth: "deep", dimension: "Careful opening", type: "textarea", label: "What truthful appreciation or respect can you include before the hard part?", defaultVisibility: "private", manualTemplate: "What I appreciate\n{answer}" },
      { id: "T_D_12", mode: "talk", sectionId: "message", depth: "deep", dimension: "Facts check", type: "pairedChoice", label: "Are your facts observable, or are interpretations mixed in?", defaultVisibility: "private", ...pairedChoice(
        ["Observable facts", "I can describe what happened with observable facts"],
        ["Interpretations mixed in", "My account includes some interpretations"],
        "I want to separate what I observed from what I inferred",
        "Neither facts nor interpretations quite capture what I want to share"
      ) },
      { id: "T_D_13", mode: "talk", sectionId: "message", depth: "deep", dimension: "Request check", type: "pairedChoice", label: "Does your request leave room for a real response?", defaultVisibility: "private", ...pairedChoice(
        ["It is a request", "My request leaves room for a real response"],
        ["It may sound like a demand", "My request may sound like a demand"],
        "I mean this as a request, though it may sound like a demand",
        "I would describe this as neither a request nor a demand"
      ) },
      { id: "T_D_14", mode: "talk", sectionId: "safety", depth: "deep", dimension: "Energy", type: "pairedChoice", label: "Do you have enough capacity to have this conversation now?", defaultVisibility: "private", ...pairedChoice(
        ["I have capacity now", "I have the capacity to talk now"],
        ["I should wait", "I should wait before we talk"],
        "I could talk now, but I also see reasons to wait",
        "I am unsure whether to talk now or wait"
      ) },
      { id: "T_D_15", mode: "talk", sectionId: "perspective", depth: "deep", dimension: "Respect", type: "text", label: "What respect or care do you want them to feel from you?", defaultVisibility: "share", manualTemplate: "What I want them to know\n{answer}" },
      { id: "T_D_16", mode: "talk", sectionId: "followup", depth: "deep", dimension: "Outcome", type: "text", label: "What would a workable outcome look like for them?", defaultVisibility: "private", manualTemplate: "What might work for them\n{answer}" },
      { id: "T_D_17", mode: "talk", sectionId: "preparation", depth: "deep", dimension: "Trust context", type: "pairedChoice", label: "How much trust is there between you going into this conversation?", defaultVisibility: "private", ...pairedChoice(
        ["There is enough trust to talk", "There is enough trust to talk"],
        ["Trust is already thin", "Trust is already thin"],
        "Trust feels fragile, but there is enough to talk",
        "I am unsure how much trust there is going into this conversation"
      ) },
      { id: "T_D_18", mode: "talk", sectionId: "followup", depth: "deep", dimension: "Support", type: "text", label: "If the talk goes poorly, who or what will help you steady yourself afterward?", defaultVisibility: "private", manualTemplate: "What could help if this goes badly\n{answer}" },
      { id: "T_D_19", mode: "talk", sectionId: "message", depth: "deep", dimension: "Language check", type: "pairedChoice", label: "Are you using specific language instead of sweeping claims?", defaultVisibility: "private", ...pairedChoice(
        ["Mostly specific language", "My language is mostly specific"],
        ["Some sweeping language to revise", "I need to revise some sweeping statements"],
        "My language is mostly specific, with a few generalizations to revisit",
        "I am unsure how specific my language is"
      ) },
      { id: "T_D_20", mode: "talk", sectionId: "message", depth: "deep", dimension: "Pacing", type: "text", label: "How long will you speak before pausing for their response?", defaultVisibility: "share", manualTemplate: "When I’ll pause for a reply\n{answer}" },
      { id: "T_D_21", mode: "talk", sectionId: "followup", depth: "deep", dimension: "Stakes", type: "text", label: "If no agreement is reached, what changes next?", defaultVisibility: "private", manualTemplate: "If we can’t agree\n{answer}" },
      { id: "T_D_22", mode: "talk", sectionId: "perspective", depth: "deep", dimension: "Active listening", type: "textarea", label: "How will you show that you are listening while they speak?", defaultVisibility: "share", manualTemplate: "How I’ll show I’m listening\n{answer}" },
      { id: "T_D_23", mode: "talk", sectionId: "perspective", depth: "deep", dimension: "Outside view", type: "text", label: "What might a fair outside observer say about this situation?", defaultVisibility: "private", manualTemplate: "How someone else might see it\n{answer}" },
      { id: "T_D_24", mode: "talk", sectionId: "followup", depth: "deep", dimension: "Closure", type: "text", label: "How will you close the conversation with care, even if it is not fully resolved?", defaultVisibility: "share", manualTemplate: "How I’d like to end the conversation\n{answer}" },
    ],
};
