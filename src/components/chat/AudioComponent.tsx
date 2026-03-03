import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { audioManager } from "../../utils/audioManager";

const AudioPlayer = ({
    url,
    duration,
    isOwn
}: {
    url: string;
    duration?: number;
    isOwn: boolean;
}) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audioManager.register(audio);

        const updateTime = () => setCurrentTime(audio.currentTime);
        const onEnded = () => setIsPlaying(false);
        const onPause = () => setIsPlaying(false);
        const onPlay = () => setIsPlaying(true);

        audio.addEventListener("timeupdate", updateTime);
        audio.addEventListener("ended", onEnded);
        audio.addEventListener("pause", onPause);
        audio.addEventListener("play", onPlay);

        return () => {
            audio.removeEventListener("timeupdate", updateTime);
            audio.removeEventListener("ended", onEnded);
            audio.removeEventListener("pause", onPause);
            audio.removeEventListener("play", onPlay);

            audioManager.unregister(audio);
        };
    }, []);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        // Block play while recording
        if (!audioManager.canPlay()) return;

        try {
            if (isPlaying) {
                audio.pause();
            } else {
                audioManager.pauseAll(audio);
                console.log("Playing audio:", url);
                audio.play();
            }
        } catch (err) {
            console.error("Audio play failed:", err);
        }
    };

    const format = (time: number) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60).toString().padStart(2, "0");
        return `${mins}:${secs}`;
    };

    const totalDuration = duration || audioRef.current?.duration || 0;
    const progress = totalDuration ? (currentTime / totalDuration) * 100 : 0;

    return (
        <div className={`flex items-center gap-3 w-64 ${isOwn ? "text-slate-950" : "text-slate-200"}`}>
            <button
                onClick={togglePlay}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/30 transition"
            >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>

            <div className="flex flex-col flex-1">
                <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-cyan-400 transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between text-[10px] mt-1 opacity-70">
                    <span>{format(currentTime)}</span>
                    <span>{format(totalDuration)}</span>
                </div>
            </div>

            <audio ref={audioRef} preload="metadata">
                <source src={url} type="audio/webm" />
            </audio>
        </div>
    );
};

export default AudioPlayer;
