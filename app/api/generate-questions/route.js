import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY, // IMPORTANT: service role on backend
);

function extractJson(content = "") {
  return content
    .replace(/```json\s*/gi, "")
    .replace(/```/g, "")
    .trim();
}

const QUESTIONS_PROMPT = `You are an expert technical interviewer.
Based on the following inputs, generate a well-structured list of high-quality interview questions:

Job Title: {{jobTitle}}

Job Description: {{jobDescription}}

Interview Duration: {{duration}}

Interview Round: {{type}}

📝 Your task:

Analyze the job description to identify key responsibilities, required skills, and expected experience level for this specific role.

Generate interview questions specifically tailored for the "{{type}}" of interviews.

The "{{type}}" is the interview round name defined by the organization. Design questions that align with the purpose and focus of this specific round based on its name and context.

Adjust the number and depth of questions to match the interview duration ({{duration}}). For example:
  - 5-10 mins: 3-5 questions
  - 15-20 mins: 5-8 questions
  - 25-30 mins: 8-12 questions

Analyze the round name to understand its purpose and generate relevant questions. For instance:
  - If the round name suggests technical assessment, focus on technical concepts, coding, system design
  - If it suggests behavioral/cultural assessment, focus on past experiences, soft skills, teamwork
  - If it suggests leadership/management, focus on leadership scenarios, decision-making
  - If it suggests domain-specific skills, focus on relevant domain knowledge

🧩 Format your response in JSON format with array list of questions.
format: interviewQuestions=[
{
 question:'',
 type:'Technical/Behavioral/Experience/Problem Solving/Leadership'
},{
...
}]

🎯 The goal is to create a structured, relevant, and time-optimized interview plan for the "{{type}}" of a {{jobTitle}} role.

Important: Intelligently interpret the round name and generate questions that match its purpose and objectives.`;

export async function POST(req) {
  try {
    const {
      jobPosition,
      jobDescription,
      duration,
      type,
      userEmail,
      company_id: organization_id,
    } = await req.json();

    console.log(
      "Body<<",
      jobPosition,
      jobDescription,
      duration,
      type,
      userEmail,
      organization_id,
    );

    const interviewType = type.roundName
    // 1️⃣ Build prompt
    const FINAL_PROMPT = QUESTIONS_PROMPT.replace("{{jobTitle}}", jobPosition)
      .replace("{{jobDescription}}", jobDescription)
      .replace("{{duration}}", duration)
      .replace("{{type}}", interviewType);

    // 2️⃣ Call AI
    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.5-flash",
      messages: [{ role: "user", content: FINAL_PROMPT }],
    });

    // 3️⃣ Clean + parse AI response
    const rawContent = completion.choices[0].message.content;
    const cleanContent = extractJson(rawContent);
    const parsed = JSON.parse(cleanContent);

    const questionList = parsed.interviewQuestions;
    console.log("questionList", questionList);
    // 4️⃣ Insert into Supabase
    const interview_id = uuidv4();

    const { data, error } = await supabase
      .from("Interviews")
      .insert([
        {
          jobPosition,
          jobDescription,
          duration,
          type: interviewType,
          questionList,
          userEmail,
          interview_id,
          // organization_id,
        },
      ])
      .select()
      .single();

    console.log("data", data);

    if (error) throw error;

    // 5️⃣ Return success
    return NextResponse.json({
      success: true,
      interview_id,
    });
  } catch (error) {
    console.error("API ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate interview" },
      { status: 500 },
    );
  }
}
