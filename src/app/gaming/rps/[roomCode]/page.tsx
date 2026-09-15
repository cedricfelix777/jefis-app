import React from 'react';

export async function generateStaticParams() {
  return [{ roomCode: 'lobby' }];
}

export default function DeletedPage() { 
  return null; 
}
