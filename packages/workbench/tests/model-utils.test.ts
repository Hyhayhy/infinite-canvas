import assert from "node:assert/strict";
import { test } from "node:test";
import { detectChannelModel } from "../src/lib/model-utils.js";

test("detectChannelModel 按中转站模型准确识别用途与默认调用脚本", () => {
    const gptImages = [
        "gpt-image-2",
        "gpt-image-2.5-flare",
        "gpt-image-2.5-sunburst",
        "gpt-image-2.6-flare",
        "gpt-image-2.6-sunburst",
    ];
    for (const name of gptImages) {
        assert.deepEqual(detectChannelModel(name), {
            name,
            capability: "image",
            scriptId: "openai-image",
        });
    }

    const geminiImages = [
        "gemini-3-pro-image-preview",
        "gemini-3.1-flash-image-preview",
        "gemini-nano-banana-2.1",
        "gemini-3.1-pro-preview",
    ];
    for (const name of geminiImages) {
        assert.deepEqual(detectChannelModel(name), {
            name,
            capability: "image",
            scriptId: "gemini-image",
        });
    }

    const yuntuVideos = [
        "TTseadanco2.5-480",
        "TTseadanco2.5-720",
        "grok-imagine-video-1.5",
        "wan3.0-prime-1080p",
        "wan3.0-prime-720p",
        "wan3.0-video-480p",
        "特价seedance-2.0-720p",
        "特价seedance-2.5-720p",
        "yj-magi-2-1.5",
        "yj-msd-2.5-720p",
        "yj-h3",
        "yj-h3-portrait",
        "yj-wan-3.0-pro",
        "yj-ml-seedance-2.5-720p",
    ];
    for (const name of yuntuVideos) {
        assert.deepEqual(detectChannelModel(name), {
            name,
            capability: "video",
            scriptId: "yuntu-video",
        });
    }

    const textModels = [
        "claude-sonnet-5-5",
        "gpt-6-astra",
        "gemini-4-neon",
        "grok-4.7",
        "deepseek-v4.1-flash-1017",
        "kimi-k3.1-pro",
    ];
    for (const name of textModels) {
        assert.deepEqual(detectChannelModel(name), {
            name,
            capability: "text",
            scriptId: "openai-chat-text",
        });
    }
});
