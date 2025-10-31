# TechNova Supportbot

Detta är en kundtjänstbot utvecklad för TechNova AB.  
Projektet är byggt som en **React-applikation** med hjälp av **LangChain.js**, **Supabase** och **Ollama**.

---

## Använd LangChain-funktion: `ConversationSummaryBufferMemory`

Jag använder `ConversationSummaryBufferMemory` eftersom den passar bättre vid längre konversationer, vilket är vanligt med en kundtjänstbot.  
Den funktionen sammanfattar äldre meddelanden till kortare versioner för att minska antalet tokens och hålla modellen effektiv.  
Samtidigt sparas de senaste meddelandena mer detaljerat, vilket gör att boten kan behålla kontexten i pågående dialoger.

---

## Screenshot från Supabase

![Supabase data](./uploadToSupabase/supabase-data.png)