import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const AudioPlayer = ({ url, duration, isOwn }: { url: string; duration?: number; isOwn: boolean }) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const onEnded = () => setIsPlaying(false);

        audio.addEventListener("timeupdate", updateTime);
        audio.addEventListener("ended", onEnded);

        return () => {
            audio.removeEventListener("timeupdate", updateTime);
            audio.removeEventListener("ended", onEnded);
        };
    }, []);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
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

            <audio ref={audioRef} src={url} preload="metadata" />
        </div>
    );
};

export default AudioPlayer;
