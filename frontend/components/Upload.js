'use client'

import { useState } from "react";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

const Upload = () => {
    const [file, setFile] = useState(null);
    const [progress, setProgress] = useState(0);
    const [downloadURL, setDownloadURL] = useState(null);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = () => {
        if (!file) return;

        const storageRef = ref(storage, `images/${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
            "state_changed",
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                setProgress(progress);
            },
            (error) => {
                setError(error);
            },
            () => {
                getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                    setDownloadURL(downloadURL);
                });
            }
        );
    };

    return (
        <div className="p-4 border rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Upload a File</h2>
            <div className="flex items-center space-x-4">
                <input type="file" onChange={handleFileChange} className="p-2 border rounded" />
                <button onClick={handleUpload} className="px-4 py-2 bg-accent text-white rounded hover:bg-opacity-80 disabled:bg-gray-400" disabled={!file}>Upload</button>
            </div>
            {progress > 0 && <div className="mt-4">
                <p>Upload Progress: {Math.round(progress)}%</p>
                <progress value={progress} max="100" className="w-full" />
                </div>}
            {error && <p className="mt-4 text-red-500">Error: {error.message}</p>}
            {downloadURL && <div className="mt-4">
                <p>File uploaded successfully!</p>
                <a href={downloadURL} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View Uploaded File</a>
                </div>}
        </div>
    );
};

export default Upload;