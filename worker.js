export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const auth = request.headers.get("Authorization");

        if (request.method === "OPTIONS") {
            return new Response(null, { status: 204, headers: corsHeaders() });
        }

        if (!env.API_KEY) {
            return openAIError("API_KEY is not configured", 500);
        }

        if (auth !== `Bearer ${env.API_KEY}`) {
            return openAIError("Unauthorized", 401);
        }

        if (request.method !== "POST") {
            return openAIError("Not allowed", 405);
        }

        try {
            if (url.pathname === "/v1/images/generations") {
                return await openAIImageResponse(request, env);
            }

            if (url.pathname === "/") {
                return await imageResponse(request, env);
            }

            return openAIError("Not found", 404);
        } catch (err) {
            return openAIError(err.message || "Failed to generate image", 500);
        }
    },
};

async function openAIImageResponse(request, env) {
    const body = await request.json();
    const image = await generateImage(env, body);

    if (body.response_format === "url") {
        return json({
            created: Math.floor(Date.now() / 1000),
            data: [{ url: `data:image/jpeg;base64,${image}` }],
        });
    }

    return json({
        created: Math.floor(Date.now() / 1000),
        data: [{ b64_json: image }],
    });
}

async function imageResponse(request, env) {
    const body = await request.json();
    const image = await generateImage(env, body);
    const binary = Uint8Array.from(atob(image), (char) => char.charCodeAt(0));

    return new Response(binary, {
        headers: {
            ...corsHeaders(),
            "Content-Type": "image/jpeg",
        },
    });
}

async function generateImage(env, body) {
    if (!body.prompt) {
        throw new Error("Prompt is required");
    }

    const input = { prompt: body.prompt };
    if (body.steps) input.steps = body.steps;
    if (body.seed) input.seed = body.seed;

    const result = await env.AI.run(
        body.model || env.MODEL || "@cf/black-forest-labs/flux-1-schnell",
        input
    );

    return result.image;
}

function openAIError(message, status) {
    return json({
        error: {
            message,
            type: "invalid_request_error",
            code: null,
        },
    }, status);
}

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders(),
            "Content-Type": "application/json",
        },
    });
}

function corsHeaders() {
    return {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
    };
}
