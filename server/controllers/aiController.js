import OpenAI from 'openai';
import sql from '../configs/db.js';
import { clerkClient } from '@clerk/express';
import axios from 'axios';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import { PDFParse } from 'pdf-parse';

const AI = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const removeTempFile = (filePath) => {
    if (!filePath) return;
    fs.unlink(filePath, () => {});
};

export const generateArticle = async (req, res) => {
    try {
        const userId = req.userId;
        const { prompt, length } = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if (!prompt) {
            return res.status(400).json({ success: false, message: 'Prompt is required.' });
        }

        if (plan !== 'premium' && free_usage >= 10) {
            return res.json({
                success: false,
                message: 'Limit reached. Upgrade to continue.',
            });
        }

        const response = await AI.chat.completions.create({
            model: GEMINI_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: Number(length) || 1000,
        });

        const content = response.choices[0].message.content;

        await sql`
            INSERT INTO creations (user_id, prompt, content, type)
            VALUES (${userId}, ${prompt}, ${content}, 'article')
        `;

        if (plan !== 'premium') {
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1,
                },
            });
        }

        res.json({ success: true, content });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const generateBlogTitle = async (req, res) => {
    try {
        const userId = req.userId;
        const { prompt } = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if (!prompt) {
            return res.status(400).json({ success: false, message: 'Prompt is required.' });
        }

        if (plan !== 'premium' && free_usage >= 10) {
            return res.json({
                success: false,
                message: 'Limit reached. Upgrade to continue.',
            });
        }

        const response = await AI.chat.completions.create({
            model: GEMINI_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 150,
        });

        const content = response.choices[0].message.content;

        await sql`
            INSERT INTO creations (user_id, prompt, content, type)
            VALUES (${userId}, ${prompt}, ${content}, 'blog-title')
        `;

        if (plan !== 'premium') {
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1,
                },
            });
        }

        res.json({ success: true, content });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const generateImage = async (req, res) => {
    try {
        const userId = req.userId;
        const { prompt, publish } = req.body;
        const plan = req.plan;

        if (!prompt) {
            return res.status(400).json({ success: false, message: 'Prompt is required.' });
        }

        if (plan !== 'premium') {
            return res.json({
                success: false,
                message: 'This feature is only available for premium subscriptions.',
            });
        }

        const pollinationsKey = process.env.POLLINATIONS_API_KEY;
        const headers = {};
        if (pollinationsKey && pollinationsKey !== 'your_pollinations_api_key') {
            headers.Authorization = `Bearer ${pollinationsKey}`;
        }

        const encodedPrompt = encodeURIComponent(prompt);
        const imageResponse = await axios.get(
            `https://gen.pollinations.ai/image/${encodedPrompt}`,
            {
                headers,
                responseType: 'arraybuffer',
            }
        );

        const contentType = imageResponse.headers['content-type'] || 'image/jpeg';
        const base64Image = `data:${contentType};base64,${Buffer.from(imageResponse.data, 'binary').toString('base64')}`;

        const { secure_url } = await cloudinary.uploader.upload(base64Image);

        await sql`
            INSERT INTO creations (user_id, prompt, content, type, publish)
            VALUES (${userId}, ${prompt}, ${secure_url}, 'image', ${Boolean(publish)})
        `;

        res.json({ success: true, content: secure_url });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const removeImageBackground = async (req, res) => {
    const image = req.file;
    try {
        const userId = req.userId;
        const plan = req.plan;

        if (plan !== 'premium') {
            return res.json({
                success: false,
                message: 'This feature is only available for premium subscriptions.',
            });
        }

        if (!image) {
            return res.status(400).json({ success: false, message: 'Image file is required.' });
        }

        const { secure_url } = await cloudinary.uploader.upload(image.path, {
            transformation: [
                {
                    effect: 'background_removal',
                    background_removal: 'remove_the_background',
                },
            ],
        });

        await sql`
            INSERT INTO creations (user_id, prompt, content, type)
            VALUES (${userId}, 'Remove background from image', ${secure_url}, 'image')
        `;

        res.json({ success: true, content: secure_url });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        removeTempFile(image?.path);
    }
};

export const removeImageObject = async (req, res) => {
    const image = req.file;
    try {
        const userId = req.userId;
        const { object } = req.body;
        const plan = req.plan;

        if (plan !== 'premium') {
            return res.json({
                success: false,
                message: 'This feature is only available for premium subscriptions.',
            });
        }

        if (!image || !object) {
            return res.status(400).json({
                success: false,
                message: 'Image file and object name are required.',
            });
        }

        const { public_id } = await cloudinary.uploader.upload(image.path);

        const imageUrl = cloudinary.url(public_id, {
            transformation: [{ effect: `gen_remove:${object}` }],
            resource_type: 'image',
        });

        await sql`
            INSERT INTO creations (user_id, prompt, content, type)
            VALUES (${userId}, ${`Removed ${object} from image`}, ${imageUrl}, 'image')
        `;

        res.json({ success: true, content: imageUrl });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        removeTempFile(image?.path);
    }
};

export const resumeReview = async (req, res) => {
    const resume = req.file;
    let parser;
    try {
        const userId = req.userId;
        const plan = req.plan;

        if (plan !== 'premium') {
            return res.json({
                success: false,
                message: 'This feature is only available for premium subscriptions.',
            });
        }

        if (!resume) {
            return res.status(400).json({ success: false, message: 'Resume PDF file is required.' });
        }

        if (resume.size > 5 * 1024 * 1024) {
            return res.json({
                success: false,
                message: 'Resume file size exceeds allowed size (5MB).',
            });
        }

        const dataBuffer = fs.readFileSync(resume.path);
        parser = new PDFParse({ data: dataBuffer });
        const pdfData = await parser.getText();

        const prompt = `Review the following resume and provide constructive feedback on its strengths, weaknesses, and areas for improvement. Resume Content:\n\n${pdfData.text}`;

        const response = await AI.chat.completions.create({
            model: GEMINI_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 1000,
        });

        const content = response.choices[0].message.content;

        await sql`
            INSERT INTO creations (user_id, prompt, content, type)
            VALUES (${userId}, 'Review the uploaded resume', ${content}, 'resume-review')
        `;

        res.json({ success: true, content });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (parser) {
            await parser.destroy().catch(() => {});
        }
        removeTempFile(resume?.path);
    }
};

export const atsResumeScore = async (req, res) => {
    const resume = req.file;
    let parser;
    try {
        const userId = req.userId;
        const { jobDescription } = req.body;
        const plan = req.plan;

        if (plan !== 'premium') {
            return res.json({
                success: false,
                message: 'This feature is only available for premium subscriptions.',
            });
        }

        if (!resume) {
            return res.status(400).json({ success: false, message: 'Resume PDF file is required.' });
        }

        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({ success: false, message: 'Job description is required.' });
        }

        if (resume.size > 5 * 1024 * 1024) {
            return res.json({
                success: false,
                message: 'Resume file size exceeds allowed size (5MB).',
            });
        }

        const dataBuffer = fs.readFileSync(resume.path);
        parser = new PDFParse({ data: dataBuffer });
        const pdfData = await parser.getText();

        const prompt = `You are an expert ATS (Applicant Tracking System) analyzer. Compare the candidate's resume against the target job description.

Respond ONLY with valid JSON (no markdown fences, no extra text) in this exact structure:
{
  "score": <integer 0-100>,
  "summary": "<2 sentence overview of fit>",
  "matchedKeywords": ["keyword1", "keyword2"],
  "missingKeywords": ["keyword1", "keyword2"],
  "improvements": ["actionable tip 1", "actionable tip 2", "actionable tip 3"]
}

Job Description:
${jobDescription.trim()}

Resume Content:
${pdfData.text}`;

        const response = await AI.chat.completions.create({
            model: GEMINI_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
            max_tokens: 900,
        });

        const raw = response.choices[0].message.content?.trim() || '';
        const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();

        let analysis;
        try {
            analysis = JSON.parse(cleaned);
        } catch {
            analysis = {
                score: 0,
                summary: raw,
                matchedKeywords: [],
                missingKeywords: [],
                improvements: [],
            };
        }

        const markdownSummary = [
            `## ATS Match Score: ${analysis.score}/100`,
            '',
            analysis.summary,
            '',
            `### Matched Keywords`,
            ...(analysis.matchedKeywords || []).map((k) => `- ${k}`),
            '',
            `### Missing Keywords`,
            ...(analysis.missingKeywords || []).map((k) => `- ${k}`),
            '',
            `### Recommended Improvements`,
            ...(analysis.improvements || []).map((tip) => `- ${tip}`),
        ].join('\n');

        await sql`
            INSERT INTO creations (user_id, prompt, content, type)
            VALUES (${userId}, ${`ATS Match (${analysis.score}%): ${jobDescription.trim().slice(0, 80)}`}, ${markdownSummary}, 'ats-score')
        `;

        res.json({ success: true, analysis });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (parser) {
            await parser.destroy().catch(() => {});
        }
        removeTempFile(resume?.path);
    }
};
