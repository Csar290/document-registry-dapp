"use client";

import { useEffect, useState } from "react";
import { useContract } from "../hooks/useContract";
import { DocumentInfo } from "../types/Document";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

// Componente DocumentHistory
export default function DocumentHistory() {
    const {
        getDocumentCount,
        getDocumentHashByIndex,
        getDocumentInfo,
    } = useContract();
    
    // Estado del componente
    const [documents, setDocuments] = useState<DocumentInfo[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);

    // Filtrar documentos según el término de búsqueda
    const filteredDocuments = documents.filter((doc) =>
        doc.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.signer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.signature.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Cargar documentos desde el contrato
    const loadDocuments = async () => {
        try {
            setLoading(true);

            const count = await getDocumentCount();
            const total = Number(count);
            
            // Obtener información de cada documento
            const arr: DocumentInfo[] = [];

            // Iterar sobre los documentos y obtener sus datos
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
            toast.error("Error loading document history");
        } finally {
            setLoading(false);
        }
    };

    // Cargar documentos al montar el componente
    useEffect(() => {
        loadDocuments();
    }, []);

    // Exportar historial a CSV
    const exportCSV = (docs: DocumentInfo[]) => {
        if (docs.length === 0) {
            toast("No documents to export");
            return;
        }

        // Crear contenido CSV
        const header = ["Hash", "Signer", "Timestamp", "Signature"];
        
        // Filas de datos
        const rows = docs.map((doc) => [
            doc.hash,
            doc.signer,
            new Date(Number(doc.timestamp) * 1000).toLocaleString(),
            doc.signature,
        ]);

        // Generar contenido CSV
        const csvContent =
            [header, ...rows]
                .map((row) =>
                    row
                        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                        .join(",")
                )
                .join("\n");
        
        // Crear y descargar el archivo CSV
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "document_history.csv";
        link.click();

        URL.revokeObjectURL(url);
    };


    return (
        <div className="p-6 mt-4 bg-slate-800 border border-slate-700 rounded-xl shadow-lg w-full">
            <h2 className="text-2xl font-semibold text-white mb-4">
                Document History
            </h2>
            <div className="flex gap-4 mb-4">
                <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={loadDocuments}
                    className="px-4 py-2 bg-blue-600 rounded text-white"
                >
                    Reload History
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => exportCSV(documents)}
                    className="px-4 py-2 bg-green-600 rounded text-white"
                >
                    Export CSV
                </motion.button>
            </div>

            <input
                type="text"
                placeholder="Search by hash, signer, or signature..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full mb-4 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />



            {loading && <p className="text-gray-300">Loading documents...</p>}

            {!loading && documents.length === 0 && (
                <p className="text-gray-400">No documents stored yet.</p>
            )}

            {!loading && documents.length > 0 && (
                <motion.div className="overflow-x-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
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
                            {filteredDocuments.map((doc, idx) => (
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
                </motion.div>
            )}
        </div>
    );
}
