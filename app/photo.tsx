'use client';
import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

// Keep the reserved space and accessible description, even if a photo fails.
export default function Photo(props:ImageProps){
 const [failed,setFailed]=useState(false);
 if(failed)return <span role={props.alt?'img':undefined} aria-label={props.alt||undefined} className="photo-failed"/>;
 return <Image {...props} alt={props.alt} onError={()=>setFailed(true)}/>;
}
