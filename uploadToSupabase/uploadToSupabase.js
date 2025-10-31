import 'dotenv/config';
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { OllamaEmbeddings } from "@langchain/community/embeddings/ollama";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";

const faqText = fs.readFileSync("./uploadToSupabase/faq.txt", "utf-8");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const embeddings = new OllamaEmbeddings({
  model: "nomic-embed-text",
  baseUrl: process.env.OLLAMA_URL,
});

async function uploadFAQ() {
  console.log(" Läser FAQ-fil och delar upp texten...");

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 550,
    chunkOverlap: 50,
    separators: ["\n\n", "\n", " ", ""],
  });

  const docs = await splitter.createDocuments([faqText]);
  console.log(`FAQ uppdelad i ${docs.length} chunkar.`);

  const vectorStore = await SupabaseVectorStore.fromDocuments(docs, embeddings, {
    client: supabase,
    tableName: "documents",
    queryName: "match_documents",
  });

  console.log(" FAQ uppladdad till Supabase!");
}

uploadFAQ().catch(console.error);
