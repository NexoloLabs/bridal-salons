"use client"
import type {ImageLoaderProps} from "next/image"

// The LCP subject has ready-made, alpha-preserving optical sizes. Nothing is
// fetched from a third-party CDN or resized on the first cold request.
export default function resolveCover({width}:ImageLoaderProps) {
 const selected=[240,320,360,430,640,768,960].find(w=>w>=width)
 return selected?"/art/cover-"+selected+".webp":"/art/cover.webp"
}
