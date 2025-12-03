import React from 'react'
import { Link } from 'react-router-dom'

const Heropage = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background dark:bg-gray-950 pt-20">
            <h1 className="text-6xl md:text-8xl font-serif mb-8 text-center tracking-tight text-foreground">
                A POS ready for what you got 😉
            </h1>

            <div className="flex gap-4 mb-16">
                <Link to="/sign-in">
                    <button className="px-6 py-3 rounded-full border border-border hover:border-foreground transition-colors text-sm font-medium text-foreground">
                        Get started
                    </button>
                </Link>
                <button className="px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium">
                    Contact sales
                </button>
            </div>

            <div className="w-full max-w-8xl px-4 md:px-8 mb-20">
                <div className="relative w-full aspect-video rounded-[2rem] overflow-hidden shadow-2xl">
                    <video
                        className="w-full h-full object-cover"
                        autoPlay
                        loop
                        muted
                        playsInline
                    >
                        <source src="/hero-video.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </div>
            </div>
        </div>
    )
}

export default Heropage