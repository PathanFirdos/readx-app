// src/PDFViewer.js
import React from "react";

const PDFViewer = ({ fileUrl }) => {
  return (
    <div style={{ height: '80vh', width: '100%' }}>
  <iframe
    src={`${process.env.REACT_APP_API_URL}/books/Can-We-Be-Strangers-Again.pdf`}
    title="PDF Viewer"
    width="100%"
    height="100%"
    style={{ border: "none" }}
  ></iframe>
</div>
  );
};

export default PDFViewer;
