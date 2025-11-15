"use client";

import { useEffect, useState } from "react";
import { useContract } from "../hooks/useContract";
import { DocumentInfo } from "../types/Document"

/*interface DocumentData {
    hash: string;
    signer: string;
    timestamp: number;
    signature: string;
}*/

export default function DocumentHistory() {
    const {
        getDocumentCount,
        getDocumentHashByIndex,
        getDocumentInfo,
    } = useContract();

    const [documents, setDocuments] = useState<DocumentInfo[]>([]);
    const [loading, setLoading] = useState(false);

    const loadDocuments = async () => {
        try {
            setLoading(true);

            const count = await getDocumentCount();
            const total = Number(count);

            const arr: DocumentInfo[] = [];

            for (let i = 0; i < total; i++) {
                const hash = await getDocumentHashByIndex(i);
                const info = await getDocumentInfo(hash);

                // info = (hash, timestamp, signer, signature)
                arr.push({
                    hash,
                    timestamp: info.timestamp,
                    signer: info.signer,
                    signature: info.signature,
                });
            }

            setDocuments(arr);
        } catch (err) {
            console.error(err);
            alert("Error loading document history");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDocuments();
    });

    return (
        <div className="p-6 mt-4 bg-gray-900/40 backdrop-blur rounded-xl">
            <h2 className="text-xl font-semibold text-white mb-4">Document History</h2>

            <button
                onClick={loadDocuments}
                className="px-4 py-2 bg-blue-600 rounded text-white mb-4"
            >
                Reload History
            </button>

            {loading && (
                <p className="text-gray-300">Loading documents...</p>
            )}

            {!loading && documents.length === 0 && (
                <p className="text-gray-400">No documents stored yet.</p>
            )}

            {!loading && documents.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-white">
                        <thead>
                            <tr className="border-b border-gray-600">
                                <th className="p-2">Hash</th>
                                <th className="p-2">Signer</th>
                                <th className="p-2">Timestamp</th>
                                <th className="p-2">Signature</th>
                            </tr>
                        </thead>

                        <tbody>
                            {documents.map((doc, idx) => (
                                <tr key={idx} className="border-b border-gray-700">
                                    <td className="p-2 break-all">{doc.hash}</td>
                                    <td className="p-2 break-all">{doc.signer}</td>
                                    <td className="p-2">
                                        {new Date(Number(doc.timestamp) * 1000).toLocaleString()}
                                    </td>
                                    <td className="p-2 break-all">
                                        {doc.signature.slice(0, 10)}...
                                        {doc.signature.slice(-10)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
