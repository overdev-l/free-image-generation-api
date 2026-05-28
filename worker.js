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
    for (const key of ["steps", "seed", "negative_prompt", "height", "width", "num_steps", "strength", "guidance"]) {
        if (body[key] !== undefined) input[key] = body[key];
    }

    if (body.size && !input.width && !input.height) {
        const [width, height] = body.size.split("x").map(Number);
        if (width && height) {
            input.width = width;
            input.height = height;
        }
    }

    const result = await env.AI.run(
        body.model || env.MODEL || "@cf/black-forest-labs/flux-1-schnell",
        input
    );

    return await imageToBase64(result);
}

async function imageToBase64(result) {
    if (result?.image) {
        return result.image;
    }

    if (result instanceof ReadableStream) {
        return bytesToBase64(new Uint8Array(await new Response(result).arrayBuffer()));
    }

    if (result instanceof ArrayBuffer) {
        return bytesToBase64(new Uint8Array(result));
    }

    if (ArrayBuffer.isView(result)) {
        return bytesToBase64(new Uint8Array(result.buffer, result.byteOffset, result.byteLength));
    }

    throw new Error("Unsupported Workers AI image response");
}

function bytesToBase64(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary);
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
