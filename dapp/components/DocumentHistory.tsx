"use client";

import { useEffect, useState } from "react";
import { useContract } from "../hooks/useContract";
import { DocumentInfo } from "../types/Document";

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
    }, []);

    return (
        <div className="p-6 mt-4 bg-slate-800 border border-slate-700 rounded-xl shadow-lg w-full">
            <h2 className="text-2xl font-semibold text-white mb-4">
                Document History
            </h2>

            <button
                onClick={loadDocuments}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white mb-4 shadow transition"
            >
                Reload History
            </button>

            {loading && <p className="text-gray-300">Loading documents...</p>}

            {!loading && documents.length === 0 && (
                <p className="text-gray-400">No documents stored yet.</p>
            )}

            {!loading && documents.length > 0 && (
                <div className="rounded-xl border border-slate-700 shadow-lg w-full">
                    <table className="w-full text-left text-white table-fixed">
                        <thead className="bg-slate-700 text-gray-200 text-lg">
                            <tr>
                                <th className="p-4 w-[30%]">Hash</th>
                                <th className="p-4 w-[25%]">Signer</th>
                                <th className="p-4 w-[15%]">Timestamp</th>
                                <th className="p-4 w-[30%]">Signature</th>
                            </tr>
                        </thead>

                        <tbody className="bg-slate-800 text-base">
                            {documents.map((doc, idx) => (
                                <tr
                                    key={idx}
                                    className="border-b border-slate-700 hover:bg-slate-700/40 transition"
                                >
                                    <td className="p-4 break-all">{doc.hash}</td>
                                    <td className="p-4 break-all">{doc.signer}</td>
                                    <td className="p-4">
                                        {new Date(Number(doc.timestamp) * 1000).toLocaleString()}
                                    </td>
                                    <td className="p-4 break-all">
                                        {doc.signature}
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
