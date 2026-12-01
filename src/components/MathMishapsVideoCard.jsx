import React, { useEffect, useState } from "react";
import { Play, ExternalLink, Calendar, Film } from "lucide-react";
import { MATH_MISHAPS_CHANNEL } from "../data/mathMishapsVideos";

export default function MathMishapsVideoCard({ video, lessonCcss }) {
  const isPastScheduledTime = () => {
    if (!video?.publishAt) return true;
    const t = Date.parse(video.publishAt);
    return Number.isNaN(t) ? true : Date.now() >= t;
  };

  // "checking" | "embed" | "external_live" | "scheduled"
  const [playerMode, setPlayerMode] = useState(() =>
    isPastScheduledTime() ? "checking" : "scheduled"
  );
  const [thumbSrc, setThumbSrc] = useState(
    video ? `https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg` : ""
  );

  useEffect(() => {
    if (!video?.videoId) return;

    let cancelled = false;
    setThumbSrc(`https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg`);
    setPlayerMode(isPastScheduledTime() ? "checking" : "scheduled");

    const checkYouTubeStatus = async () => {
      try {
        const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${video.videoId}`
        )}&format=json`;
        const res = await fetch(oembedUrl);
        if (cancelled) return;

        if (res.ok) {
          setPlayerMode("embed");
        } else if (res.status === 401) {
          // Publicly live on YouTube Shorts, with external iframe playback currently disabled on YT
          setPlayerMode("external_live");
        } else if (res.status === 403) {
          // Uploaded & scheduled on YouTube (private until publishAt)
          setPlayerMode("scheduled");
        } else {
          setPlayerMode(isPastScheduledTime() ? "embed" : "scheduled");
        }
      } catch {
        if (!cancelled) {
          setPlayerMode(isPastScheduledTime() ? "embed" : "scheduled");
        }
      }
    };

    checkYouTubeStatus();
    return () => {
      cancelled = true;
    };
  }, [video?.videoId, video?.publishAt]);

  if (!video) return null;

  const formattedPremiere = video.publishAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      }).format(new Date(video.publishAt))
    : null;

  return (
    <section className="math-mishaps-video-section" aria-label="Math Mishaps Video Lesson">
      <h3 className="section-divider-title" style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
        <Film size={22} />
        <span>Watch It in Action — Math Mishaps</span>
      </h3>

      <div className="math-mishaps-card">
        {/* 9:16 Vertical YouTube Shorts Player Frame */}
        <div className="math-mishaps-player-wrap">
          {playerMode === "embed" || playerMode === "checking" ? (
            <iframe
              className="math-mishaps-iframe"
              src={video.embedUrl}
              title={`${video.title} — Math Mishaps (${lessonCcss || video.standards.join(", ")})`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : playerMode === "external_live" ? (
            <a
              href={video.shortsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="math-mishaps-poster-link"
              aria-label={`Watch ${video.title} on YouTube Shorts`}
            >
              <img
                src={thumbSrc}
                alt={video.title}
                className="math-mishaps-poster-img"
                onError={() => {
                  if (!thumbSrc.endsWith("hqdefault.jpg")) {
                    setThumbSrc(`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`);
                  }
                }}
              />
              <div className="math-mishaps-poster-overlay">
                <div className="math-mishaps-play-circle">
                  <Play size={28} fill="#ffffff" />
                </div>
                <span className="math-mishaps-poster-cta">Watch Short on YouTube</span>
              </div>
            </a>
          ) : (
            <a
              href={MATH_MISHAPS_CHANNEL.shortsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="math-mishaps-scheduled-box"
            >
              <Calendar size={34} className="math-mishaps-scheduled-icon" />
              <span className="math-mishaps-scheduled-tag">Upcoming Release</span>
              <strong className="math-mishaps-scheduled-title">{video.title}</strong>
              {formattedPremiere && (
                <span className="math-mishaps-scheduled-time">
                  Premieres {formattedPremiere}
                </span>
              )}
              <span className="math-mishaps-scheduled-sub">
                Auto-embeds here as soon as it goes live on {MATH_MISHAPS_CHANNEL.handle}
              </span>
            </a>
          )}
        </div>

        {/* Episode Context & Channel Links */}
        <div className="math-mishaps-info">
          <div className="math-mishaps-badges">
            <span className="math-mishaps-ep-badge">
              {MATH_MISHAPS_CHANNEL.name} • {video.episodeCode}
            </span>
            <span className="math-mishaps-ccss-pill">
              CCSS {lessonCcss || video.standards[0]}
            </span>
          </div>

          <h4 className="math-mishaps-title">{video.title}</h4>
          <p className="math-mishaps-subtitle">"{video.youtubeTitle}"</p>
          <p className="math-mishaps-summary">{video.summary}</p>

          <div className="math-mishaps-actions">
            <a
              href={playerMode === "scheduled" ? MATH_MISHAPS_CHANNEL.shortsUrl : video.shortsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary btn-small math-mishaps-watch-btn"
            >
              <Play size={14} />
              <span>
                {playerMode === "scheduled" ? "Preview Channel Shorts" : "Watch on YouTube"}
              </span>
              <ExternalLink size={13} />
            </a>

            <a
              href={MATH_MISHAPS_CHANNEL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary btn-small math-mishaps-channel-btn"
            >
              <span>{MATH_MISHAPS_CHANNEL.handle} Channel</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
