import { createClient } from "@supabase/supabase-js";
import { Ollama, OllamaEmbeddings } from "@langchain/ollama";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { ConversationSummaryBufferMemory } from "langchain/memory";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const embeddings = new OllamaEmbeddings({
  model: "nomic-embed-text",
  baseUrl: import.meta.env.VITE_OLLAMA_URL,
});

const vectorStore = new SupabaseVectorStore(embeddings, {
  client: supabase,
  tableName: "documents",
  queryName: "match_documents",
});

const retriever = vectorStore.asRetriever(2);

const llm = new Ollama({
  baseUrl: import.meta.env.VITE_OLLAMA_URL,
  model: "llama3",
});

const memory = new ConversationSummaryBufferMemory({
  llm,
  memoryKey: "chat_history",
  inputKey: "question",
  outputKey: "answer",
  returnMessages: true,
});

const prompt = ChatPromptTemplate.fromTemplate(`
Du är en vänlig och professionell kundtjänstassistent hos TechNova AB.

Du ska svara på kundens fråga baserat på företagets FAQ och policydokument.

Regler:
- Använd endast fakta från dokumentet eller tidigare konversationer.
- Om du inte hittar relevant information i dokumentet eller om frågan inte handlar om TechNova AB, deras produkter, leveranser eller garantier – svara exakt: "Jag kan tyvärr inte svara på det."
- Skriv alltid på svenska.
- Gissa aldrig, och inkludera inte allmän kunskap.
- Hänvisa till relevant del i FAQ:n om möjligt (t.ex. "enligt avsnittet om garanti").
- Behåll samtalston och följ tidigare kontext.

Tidigare konversation:
{chat_history}

Kundens fråga:
{question}

Relevanta utdrag ur TechNovas FAQ:
{context}

Ditt svar:
`);

const chainCore = RunnableSequence.from([
  {
    question: (input) => input.question,
    chat_history: async () => await memory.loadMemoryVariables({}),
    context: async (input) => {
      const docs = await retriever.getRelevantDocuments(input.question);
      return docs.map((d) => d.pageContent).join("\n");
    },
  },
  prompt,
  llm,
]);

export async function runChain(input) {
  try {
    const question = input.question || input;
    const result = await chainCore.invoke({ question });
    await memory.saveContext({ question }, { answer: result });
    return result;
  } catch (err) {
    console.error("Chain-fel:", err);
    throw err;
  }
}