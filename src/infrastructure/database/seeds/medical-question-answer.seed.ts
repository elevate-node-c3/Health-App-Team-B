import 'dotenv/config';
import { Client } from 'pg';

const QUESTION_ID = '91573852-6396-4d14-8e88-385e58e5545f';

const ANSWER =
  'Headaches can have many possible causes. Since the symptoms have lasted for two days, please consult a doctor if they continue, become severe, or are associated with other concerning symptoms.';

const MEDICAL_DISCLAIMER =
  'The answers are not intended for diagnoses, treatment or prescription. For these, Please consult a doctor';

async function seedMedicalQuestionAnswer() {
  if (!process.env.DB_URL) {
    throw new Error('DB_URL is not defined');
  }

  const client = new Client({
    connectionString: process.env.DB_URL,
  });

  try {
    await client.connect();

    const result = await client.query(
      `
      UPDATE medical_questions
      SET
        answer = $1,
        disclaimer = $2,
        "answeredAt" = NOW(),
        status = $3
      WHERE id = $4
      `,
      [ANSWER, MEDICAL_DISCLAIMER, 'answered', QUESTION_ID],
    );

    if (result.rowCount === 0) {
      throw new Error(`Medical question not found: ${QUESTION_ID}`);
    }

    console.log('');
    console.log('========================================');
    console.log('Medical question answer seed completed.');
    console.log('========================================');
    console.log(`Question ID: ${QUESTION_ID}`);
    console.log('Status: ANSWERED');
    console.log('Answer added: Yes');
    console.log('Disclaimer added: Yes');
    console.log('========================================');
  } finally {
    await client.end();
  }
}

seedMedicalQuestionAnswer().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

// pnpm exec tsx src/infrastructure/database/seeds/medical-question-answer.seed.ts