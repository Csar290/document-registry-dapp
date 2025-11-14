"use client";

import { useState } from "react";
import FileUploader from "../components/FileUploader";
import DocumentSigner from "../components/DocumentSigner";

export default function HomePage() {
  const [hash, setHash] = useState("");

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-3xl font-bold text-white">Upload & Sign Document</h1>

      <FileUploader onHashCalculated={setHash} />

      {hash && <DocumentSigner hash={hash} />}
    </div>
  );
}
