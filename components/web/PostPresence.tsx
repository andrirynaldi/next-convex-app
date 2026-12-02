'use client'
import usePresence from "@convex-dev/presence/react";
import FacePile from "@convex-dev/presence/facepile";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface iApProps{
    roomId: Id<"posts">,
    userId: string
}

export function PostPresence({roomId,userId}:iApProps) {
    const presenceState = usePresence(api.presence, roomId, userId);
    if (!presenceState || presenceState.length === 0) {
        return null;
    }
    return (
        <div className="flex items-center gap-2">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Viewing now</p>
            <div className="">
                <FacePile presenceState={presenceState}/>
            </div>
        </div>
    )
}