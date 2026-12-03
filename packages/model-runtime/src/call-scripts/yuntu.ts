import type { CallScript } from "@infinite-canvas/shared/models";
import { createCallScriptSource } from "./template.js";

export const yuntuScripts: CallScript[] = [
    {
        id: "yuntu-video",
        name: "Yuntu Videos 协议视频",
        description: "创建：POST /v1/videos（JSON）\n查询与下载：GET /v1/videos/{id}、/{id}/content\n适配远境 / 吱吱鼠等 JSON 视频中转插件；本地参考素材需公网链接。",
        logo: "/icons/openai.svg",
        invertInDark: true,
        capability: "video",
        source: createCallScriptSource("video", String.raw`const { model, prompt, images, videos, audios, taskId, options, utils } = params;
// taskId 为空时创建任务；有值时查询一次，应用负责持续查询与恢复。
const FAILED_STATUSES = ["failed", "failure", "error", "cancelled", "canceled", "expired"];
const PENDING_STATUSES = ["queued", "pending", "submitted", "created", "in_progress", "processing", "running"];
const COMPLETED_STATUSES = ["completed", "succeeded", "success", "done"];
function unwrap(payload) {
    if (taskId && FAILED_STATUSES.includes(String(payload?.status || payload?.state || "").toLowerCase())) {
        return payload;
    }
    if (
        payload?.error ||
        (payload?.code !== undefined && payload?.code !== 0 && payload?.code !== "0")
    ) {
        throw new Error("video request failed");
    }
    return payload?.code !== undefined ? payload.data : payload;
}
if (taskId) {
    const state = unwrap(await utils.http.get("/videos/" + encodeURIComponent(taskId)));
    const status = String(state.status || state.state || "").toLowerCase();
    if (FAILED_STATUSES.includes(status)) {
        const msg =
            typeof state.error === "string"
                ? state.error
                : state.error?.message || state.fail_reason || state.message;
        return msg ? { status: "failed", message: msg } : { status: "failed" };
    }
    const url =
        state.url ||
        state.video_url ||
        state.result_url ||
        state.video?.url ||
        state.content?.video_url ||
        state.content?.url ||
        state.output?.url;
    if (url && !PENDING_STATUSES.includes(status)) {
        return {
            status: "completed",
            result: { url },
        };
    }
    if (COMPLETED_STATUSES.includes(status)) {
        return {
            status: "completed",
            result: await utils.http.get("/videos/" + encodeURIComponent(taskId) + "/content", {
                responseType: "blob",
            }),
        };
    }
    return { status: "pending" };
}
const body = {
    model,
    prompt,
};
const seconds = Number(options.seconds);
if (Number.isFinite(seconds) && seconds > 0) {
    body.seconds = seconds;
}
if (options.size) {
    body.size = options.size;
}
if (options.ratio && options.ratio !== "auto") {
    body.ratio = options.ratio;
}
if (options.resolution) {
    const res = String(options.resolution).trim();
    body.resolution = /^(480|720|1080)$/.test(res) ? res + "p" : res;
}
if (typeof options.generateAudio === "boolean") {
    body.generate_audio = options.generateAudio;
}
const referenceMode = options.mode === "reference" || videos.length > 0 || audios.length > 0;
if (images.length) {
    const imageUrls = await Promise.all(images.map((item) => utils.toPublicUrl(item)));
    if (!referenceMode) {
        body.first_frame = { image_url: imageUrls[0] };
        if (imageUrls[1]) {
            body.last_frame = { image_url: imageUrls[1] };
        }
        if (imageUrls.length > 2) {
            body.reference_images = imageUrls.slice(2).map((url) => ({ image_url: url }));
        }
    } else {
        body.reference_images = imageUrls.map((url) => ({ image_url: url }));
    }
}
if (videos.length) {
    const videoUrls = await Promise.all(videos.map((item) => utils.toPublicUrl(item)));
    body.reference_videos = videoUrls.map((url) => ({ video_url: url }));
}
if (audios.length) {
    const audioUrls = await Promise.all(audios.map((item) => utils.toPublicUrl(item)));
    body.reference_audios = audioUrls.map((url) => ({ audio_url: url }));
}
const created = unwrap(await utils.http.post("/videos", body));
const id = created?.id || created?.task_id;
if (!id) {
    throw new Error("video request failed");
}
return { id };`),
    },
];
