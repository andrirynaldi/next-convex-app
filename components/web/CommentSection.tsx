"use client"
import { Loader2, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { commentShcema } from "@/app/schemas/comment";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { Preloaded, useMutation, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import z from "zod";
import { toast } from "../ui/toast";
import { useTransition } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Separator } from "../ui/separator";

export function CommentSection(props:{preloadedComments:Preloaded<typeof api.comments.getCommentsByPostId>}) {
    const [isPending, startTransition] = useTransition();
    const params = useParams<{ postId: Id<'posts'> }>();
    // const data = useQuery(api.comments.getCommentsByPostId, {
    //     postId: params.postId
    // });
    const data = usePreloadedQuery(props.preloadedComments);

    const createComment = useMutation(api.comments.createComment);
    const form = useForm({
        resolver: zodResolver(commentShcema),
        defaultValues: {
            body: "",
            postId: params.postId,
        }
    });

    function onSubmit(data:z.infer<typeof commentShcema>) {
        startTransition(async() => {
             try {
            await createComment(data);
            toast.add({
                type: "success",
                title: "Success",
                description: "Comment posted"
            });
        } catch {
            toast.add({
                type: "error",
                title: "Error",
                description: "Failed to add comment"
            });
       }
        })
    }

    if (data===undefined) {
        return (
            <div>Loading.....</div>
        )
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-2 border-b">
                <MessageSquare className="size-5" />
                <h2 className="text-xl font-bold">{data.length} Comments</h2>
            </CardHeader>
            <CardContent className="space-y-8">
                <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                    <Controller name="body" control={form.control} render={({field, fieldState}) => (
                        <Field>
                            <FieldLabel>Comment</FieldLabel>
                                <Textarea aria-invalid={fieldState.invalid} placeholder="Share your thought" {...field} />
                                {fieldState.invalid && (<FieldError errors={[fieldState.error]}/>)}
                        </Field>
                    )} />
                    <Button type="submit" disabled={isPending}>
                        {
                            isPending?<><Loader2 className="animate-spin size-4"/><span>Loading....</span></>:<span>Submit</span>
                        }
                    </Button>
                    

                    <section className="space-y-6">
                        {
                            data.map((comment) => (
                                <div className="flex gap-4" key={comment._id}>
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarImage
                                            src={`https://avatar.vercel.sh/rauchg.svg?text=${comment.authorName.slice(0,2).toUpperCase()}`}
                                            alt={comment.authorName}
                                        />
                                        <AvatarFallback>
                                            {comment.authorName.slice(0,2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <p className="font-semibold text-sm">{comment.authorName}</p>
                                            <p className="text-muted-foreground  text-xs">{new Date(comment._creationTime).toLocaleDateString("en-US")}</p>
                                        </div>
                                        <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{comment.body}</p>
                                    </div>
                                </div>
                            ))
                        }
                    </section>

                </form>

                {data.length>0 && <Separator/>}

            </CardContent>
        </Card>
    )
}