/**
 * AI Parent Letter Generator
 *
 * Generates professional, empathetic parent notification letters when a student
 * is absent from school. Uses OpenAI if an API key is configured, otherwise
 * falls back to a smart template engine that produces varied, context-aware letters.
 */

const LETTER_TEMPLATES = [
  {
    style: 'formal',
    build(ctx) {
      return `Dear ${ctx.parentName},

We hope this message finds you well. We are writing to inform you that your child, ${ctx.studentName}, was recorded as absent from school on ${ctx.absenceDate}.

At ${ctx.schoolName}, we believe that consistent attendance is one of the most important factors in a student's academic success. Every day in the classroom provides valuable learning opportunities that are difficult to replicate outside of school.

We understand that absences can occur for many reasons, and we want to work together with you to ensure ${ctx.studentName} does not fall behind. If there are any circumstances affecting your child's ability to attend school, please do not hesitate to reach out to us. We are here to support your family in any way we can.

${ctx.dropoutReason ? `We are also aware that ${ctx.studentName} has previously faced challenges related to: ${ctx.dropoutReason}. Our team is committed to providing the necessary support to help overcome these obstacles.\n\n` : ''}Please ensure ${ctx.studentName} returns to school as soon as possible. If the absence was due to illness, a medical note would be appreciated upon return.

Thank you for your attention to this matter and your continued partnership in your child's education.

Warm regards,
${ctx.schoolName} Administration
Zero Out Of School Program`;
    },
  },
  {
    style: 'caring',
    build(ctx) {
      return `Dear ${ctx.parentName},

We missed ${ctx.studentName} at school today (${ctx.absenceDate}) and wanted to reach out to you personally.

Your child's presence in class matters greatly — not just for academics, but for the friendships, activities, and daily growth that happen when students are engaged with their school community.

${ctx.dropoutReason ? `We understand that ${ctx.studentName} has faced difficulties in the past (${ctx.dropoutReason}), and we want you to know that our doors are always open. Our support team is ready to help address any ongoing challenges.\n\n` : ''}If ${ctx.studentName} is unwell, we wish them a speedy recovery. If there are other reasons for the absence, we would love to hear from you so we can help.

Let's work together to keep ${ctx.studentName} on track. Please feel free to contact us at any time.

With care,
${ctx.schoolName} Team
Zero Out Of School Program`;
    },
  },
  {
    style: 'urgent',
    build(ctx) {
      return `Dear ${ctx.parentName},

This letter is to notify you that ${ctx.studentName} was absent from school on ${ctx.absenceDate}.

Regular school attendance is essential for academic progress and is required by education policy. Students who miss school frequently are at a significantly higher risk of falling behind their peers and, in some cases, dropping out entirely.

${ctx.dropoutReason ? `Given that ${ctx.studentName} has previously experienced challenges (${ctx.dropoutReason}), it is especially important that we work together to maintain consistent attendance and prevent any further disruption to their education.\n\n` : ''}We strongly encourage you to ensure ${ctx.studentName} returns to school immediately. If there are barriers preventing attendance, please contact us right away so we can connect you with available resources and support services.

Every day counts in your child's education journey. Let us partner together to give ${ctx.studentName} the best possible future.

Sincerely,
${ctx.schoolName} Administration
Zero Out Of School Program`;
    },
  },
];

function pickTemplate(childId, date) {
  const hash = (childId * 31 + date.replace(/-/g, '').slice(-4)) % LETTER_TEMPLATES.length;
  return LETTER_TEMPLATES[Math.abs(hash) % LETTER_TEMPLATES.length];
}

async function generateWithOpenAI(ctx, apiKey) {
  const { default: fetch } = await import('node-fetch').catch(() => ({ default: globalThis.fetch }));

  const prompt = `You are a professional school administrator. Write a parent notification letter for the following situation:

- Student Name: ${ctx.studentName}
- Parent Name: ${ctx.parentName}
- School: ${ctx.schoolName}
- Absence Date: ${ctx.absenceDate}
${ctx.dropoutReason ? `- Previous dropout reason: ${ctx.dropoutReason}` : ''}
${ctx.district ? `- District: ${ctx.district}` : ''}

The letter should be:
1. Professional and empathetic
2. Emphasize the importance of school attendance
3. Offer support and understanding
4. Encourage the parent to ensure the child returns to school
5. Mention the Zero Out Of School program's commitment to every child's education

Write only the letter body, starting with "Dear ${ctx.parentName}," and ending with a sign-off.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content.trim();
}

export async function generateParentLetter(child, absenceDate) {
  const ctx = {
    studentName: child.full_name,
    parentName: child.parent_name || 'Parent/Guardian',
    schoolName: 'Zero Out Of School',
    absenceDate,
    dropoutReason: child.dropout_reason || '',
    district: child.district || '',
  };

  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      return await generateWithOpenAI(ctx, apiKey);
    } catch (err) {
      console.warn('OpenAI generation failed, falling back to template:', err.message);
    }
  }

  const template = pickTemplate(child.id, absenceDate);
  return template.build(ctx);
}
