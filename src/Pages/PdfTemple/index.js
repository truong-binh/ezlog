import React, { useState } from "react";
import { Button, Select } from "antd";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import GVT from "./components/GVT";
pdfMake.vfs = pdfFonts;
import htmlToPdfMake from "html-to-pdfmake";

const paper = [
  {
    value: "A1",
    label: "A1",
    width: "594mm",
    height: "841mm",
  },
  {
    value: "A2",
    label: "A2",
    width: "420mm",
    height: "594mm",
  },
  {
    value: "A3",
    label: "A3",
    width: "297mm",
    height: "420mm",
  },
  {
    value: "A4",
    label: "A4",
    width: "210mm",
    height: "297mm",
  },
  {
    value: "A5",
    label: "A5",
    width: "148mm",
    height: "210mm",
  },
  {
    value: "A6",
    label: "A6",
    width: "74mm",
    height: "105mm",
  },
];
function PdfTemplate() {
  const [style, setStyle] = useState(paper[3]);
  const print = () => {
    console.log(document.getElementById(`GVT`).outerHTML);
    const data = htmlToPdfMake(document.getElementById(`GVT`).outerHTML, {
      tableAutoSize: true,
    });
    const doc = {
      pageSize: "A5",
      pageOrientation: "portrait",
      content: [...data],
    };
    pdfMake.createPdf(doc).print();
  };
  return (
    <>
      <div>
        <Select
          defaultValue="A4"
          style={{
            width: 120,
          }}
          onChange={(i, _) => {
            console.log(i, _);
            setStyle(_);
          }}
          options={paper}
        />
        <Button onClick={print} />
      </div>
      <div>
        <html>
          <header>
            <link
              rel="stylesheet"
              href="https://unpkg.com/primeflex@^3/primeflex.css"
            />
            <link
              rel="stylesheet"
              href="https://unpkg.com/primeflex/themes/saga-blue.css"
            />
          </header>
          <div className="">
            <div className="bg-white text-900 w-min h-min">
              <GVT {...style} />
            </div>
          </div>
        </html>
      </div>
    </>
  );
}

export default PdfTemplate;
