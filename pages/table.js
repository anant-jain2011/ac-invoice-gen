import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Switch,
} from "@headlessui/react";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import {
  CheckIcon,
  MinusCircleIcon,
  PlusCircleIcon,
} from "@heroicons/react/20/solid";
import { useRouter } from "next/router";
import Loader from "@/components/Loader";
import { ToastContainer, toast } from 'react-toastify';
import { GoogleGenAI } from "@google/genai";

const gsts = ["05AAACI5950L1ZG", "24AAACI5950L1ZG", "33AAACI5950L1ZH"];
const adds = {
  "05AAACI5950L1ZG": <tbody>
    <tr>
      <td className="px-4">TO,</td>
    </tr>
    <tr>
      <td className="px-4">M/S ITC LIMITED,</td>
    </tr>
    <tr>
      <td className="px-4">PACKAGING & PRINTING PRODUCT FACTORY,</td>
    </tr>
    <tr>
      <td className="px-4">PLOT NO - 1, SECTOR 11,</td>
    </tr>
    <tr>
      <td className="px-4">INTEGRATED INDUSTRIAL ESTATE,</td>
    </tr>
    <tr>
      <td className="px-4">SIDCUL, HARIDWAR - 249403</td>
    </tr>
  </tbody>,
  "24AAACI5950L1ZG": <tbody>
    <tr>
      <td className="px-4">TO,</td>
    </tr>
    <tr>
      <td className="px-4">M/S ITC LIMITED (SBU-PPB) - AHM,</td>
    </tr>
    <tr>
      <td className="px-4">MEMDABAD-NADIAD ROAD,</td>
    </tr>
    <tr>
      <td className="px-4">PAIKI, SILOD VILLAGE,</td>
    </tr>
    <tr>
      <td className="px-4">NADIAD TALUK, KHEDA DISTRICT,</td>
    </tr>
    <tr>
      <td className="px-4">GUJARAT, INDIA - 387320</td>
    </tr>
  </tbody>,
"33AAACI5950L1ZH":<tbody>
    <tr>
      <td className="px-4">TO,</td>
    </tr>
    <tr>
      <td className="px-4">M/S ITC LTD (SBU-PPB),</td>
    </tr>
    <tr>
      <td className="px-4">TVT PLANT,</td>
    </tr>
    <tr>
      <td className="px-4">TIRUVOTTIYUR,</td>
    </tr>
    <tr>
      <td className="px-4">CHENNAI - 600019</td>
    </tr>
    <tr>
      <td className="px-4">33 TAMIL NADU, INDIA</td>
    </tr>
  </tbody>
};

let types = {
  type1: [
    <th>SR NO.</th>,
    <th>CN DATE</th>,
    <th>CN NO.</th>,
    <th>FROM</th>,
    <th>DESTINATION</th>,
    <th>HSN/SAC CODE</th>,
    <th>TRANSPORT</th>,
    <th>SENDER</th>,
    <th>RECEIVER</th>,
    <th>NO. OF PKG</th>,
    <th>WEIGHT</th>,
    <th>FREIGHT AMOUNT</th>,
    <th>TOTAL AMOUNT</th>,
  ],
  type2: [
    <th>SR NO.</th>,
    <th>CN DATE</th>,
    <th>CN NO.</th>,
    <th>FROM</th>,
    <th>DESTINATION</th>,
    <th>HSN/SAC CODE</th>,
    <th>TRANSPORT</th>,
    <th>INVOICE NO.</th>,
    <th>MATERIAL DESCRIPTION</th>,
    <th>VEHICLE NO.</th>,
    <th>NO. OF PKG</th>,
    <th>WEIGHT</th>,
    <th>FREIGHT AMOUNT</th>,
    <th>TOTAL AMOUNT</th>,
  ],
  type3: [
    <th>SR NO.</th>,
    <th>CN DATE</th>,
    <th>CN NO.</th>,
    <th>FROM</th>,
    <th>DESTINATION</th>,
    <th>HSN/SAC CODE</th>,
    <th>TRANSPORT</th>,
    <th>INVOICE NO.</th>,
    <th>MATERIAL DESCRIPTION</th>,
    <th>VEHICLE NO.</th>,
    <th>NO. OF PKG</th>,
    <th>WEIGHT</th>,
    <th>FREIGHT AMOUNT</th>,
    <th>TOTAL AMOUNT</th>,
  ],
};

let mkeys = ["rate_per_kg", "freight_amount", "vehicle_charges"];

function Input(props) {
  return (
    <textarea
      className="w-full h-full [&::-webkit-scrollbar]:hidden resize-none overflow-hidden border-gray-800 py-2 px-3 text-sm focus:outline-none"
      autoComplete={"off"}
      spellCheck={false}
      onChange={(e) => props.tululu(props.Key, e.target.value, props.idx)}
      {...props}
    />
  );
}

function InputBox({ items, selected, setSelected, com }) {
  const its = com ? items.map((a) => a.text) : items;
  const [query, setQuery] = useState("");

  // Calculate filtered items dynamically on render
  const filteredItems = query === ""
    ? (its || [])
    : its?.filter((item) =>
      item?.toLowerCase().includes(query.toLowerCase())
    ) || [];

  const handleChange = (value) => {
    setSelected(value);
  };

  const handleClose = () => {
    // REQUIREMENT 2: Retain unique custom values when leaving the field.
    // If the user typed a custom query and didn't pick an option from the list,
    // force save that query text into the selected state instead of wiping it out.
    if (query !== "" && !its.includes(query)) {
      setSelected(query);
    }
    // Optional: Clear search tracking after saving state
    setQuery("");
  };

  return (
    <Combobox
      value={selected}
      onChange={handleChange}
      onClose={handleClose} // ← Catches the event when focus leaves the box
      immediate             // ← REQUIREMENT 1: Opens dropdown instantly on focus
    >
      <div className={clsx("relative", com ? "w-full" : "w-2/3")}>

        <ComboboxInput
          className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:outline-none focus:border-blue-500"
          autoComplete="off"
          spellCheck={false}
          // Safely print the string if selected is an object or text
          displayValue={(item) => (typeof item === 'object' ? item?.text : item) || ""}
          onChange={(e) => setQuery(e.target.value)}
        />

        <ComboboxOptions className="absolute mt-1 w-full rounded-lg bg-white shadow-lg z-10 max-h-60 overflow-auto border border-gray-100"
          modal={false} >
          {filteredItems.map((item, id) => (
            <ComboboxOption
              key={id}
              value={item}
              className={({ active }) =>
                clsx(
                  "flex items-center gap-2 px-3 py-2 cursor-pointer text-sm select-none",
                  active ? "bg-blue-100 text-blue-900" : "text-gray-900"
                )
              }
            >
              {({ selected: isSelected }) => (
                <>
                  <CheckIcon
                    className={clsx(
                      "w-4 h-4 text-blue-600",
                      isSelected ? "visible" : "invisible"
                    )}
                  />
                  <span className={clsx(isSelected ? "font-medium" : "font-normal")}>
                    {item}
                  </span>
                </>
              )}
            </ComboboxOption>
          ))}
        </ComboboxOptions>
      </div>
    </Combobox>
  );
}

const Table = () => {
  const router = useRouter();
  const ref = useRef();
  const [gt, setGt] = useState(0);
  const [words, setWords] = useState("");
  const [head, setHead] = useState([]);
  const [template, setTemplate] = useState({});
  const [loading, setLoading] = useState(false);
  const [saves, setSaves] = useState([]);
  const [dw, setDw] = useState({});
  const [bill, setBill] = useState({
    date: "",
    code: "",
    gst: "",
    add: "",
    igst: false,
    t3: { rpk: false, vc: false, fac: false, ec: "", ep: 0 },
  });
  const [voiceData, setVoiceData] = useState([]);
  const resizeRef = useRef(null);
  const [rh, setRh] = useState(80);
  const resizeRowRef = useRef(null);

  function startResize(e, key) {
    resizeRef.current = {
      key,
      startX: e.clientX,
      startWidth: dw[key] || 60,
    };
  }

  function startRowResize(e, rowIndex) {
    resizeRowRef.current = {
      rowIndex,
      startY: e.clientY,
      startHeight: rh || 80,
    };

    e.preventDefault();
  }

  useEffect(() => {
    function onMove(e) {
      // column resize
      if (resizeRef.current) {
        let prevSDATA = JSON.parse(localStorage.getItem("sData") || "{}");
        const { key, startX, startWidth } = resizeRef.current;

        const newWidth = Math.max(
          30,
          startWidth + e.clientX - startX
        );

        setDw(prev => {
          const r = { ...prev, [key]: newWidth };
          localStorage.setItem("sData", JSON.stringify({ dw: r, rh: prevSDATA.rh }));
          return r;
        });
      }

      // row resize
      if (resizeRowRef.current) {
        let prevSDATA = JSON.parse(localStorage.getItem("sData") || "{}");
        const { startY, startHeight } = resizeRowRef.current;
        const newHeight = Math.max(40, startHeight + e.clientY - startY);

        setRh(newHeight);
        localStorage.setItem("sData", JSON.stringify({ dw: prevSDATA.dw, rh: newHeight }));
      }
    }

    function onUp() {
      resizeRef.current = null;
      resizeRowRef.current = null;
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  let updateRPKVC = (rpk, vc, ec) => {
    if (!router.query.type || router.query.type === "type2") return;

    let hh = [...types[router.query.type]];

    const freightIdx = hh.findIndex(
      h => h.props.children === "FREIGHT AMOUNT"
    );

    if (rpk) {
      hh.splice(freightIdx, 0, <th>RATE PER KG</th>);
    }

    if (vc) {
      const idx = hh.findIndex(
        h => h.props.children === "FREIGHT AMOUNT"
      );

      hh.splice(
        idx + 1,
        0,
        <th>VEHICLE CHARGES</th>
      );
    }

    if (ec) {
      const idx = bill.t3.ep || hh.findIndex(
        h => h.props.children === "TOTAL AMOUNT"
      );

      hh.splice(idx, 0, <th>{ec}</th>);
      setBill({ ...bill, t3: { ...bill.t3, ep: idx } });
    };

    setHead(hh);
  }

  let handlePosi = (e) => {
    if (router.query.type === "type2") return;

    let prev = head.at(bill.t3.ep);

    setHead(head.toSpliced(bill.t3.ep, 1).toSpliced(e.target.value, 0, prev));

    setBill({ ...bill, t3: { ...bill.t3, ep: e.target.value } });
  };

  useEffect(() => {
    updateRPKVC(bill.t3.rpk, bill.t3.vc, bill.t3.ec);
  }, [bill.t3.rpk, bill.t3.ec, bill.t3.vc, bill.t3.fac]);

  useEffect(() => {
    const newTemplate = head
      .map(tag => get_(tag.props.children))
      .reduce((acc, key) => {
        acc[key] = "";
        return acc;
      }, {});

    setTemplate(newTemplate);

    setVoiceData(prev =>
      prev.map(row => {
        const newRow = { ...row };

        Object.keys(newTemplate).forEach(key => {
          if (!(key in newRow)) {
            newRow[key] = "";
          }
        });

        Object.keys(newRow).forEach(key => {
          if (!(key in newTemplate)) {
            delete newRow[key];
          }
        });

        return newRow;
      })
    );
  }, [head]);

  function hasSd(k) {
    return parseInt(k) == k ? parseInt(k) : +k;
  }

  const save = async () => {
    setLoading({ text: "Saving invoice...", st: true });

    var { id, type } = router.query;

    let recentDataRaw = localStorage.getItem("recents");
    let recentData = recentDataRaw ? JSON.parse(recentDataRaw) : [];

    if (!id) {
      const resp = await fetch("/api/add-voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bill, voiceData, type, words }),
      });

      if (recentData.length == 3) {
        recentData.pop();
      }

      recentData = [{ bill, voiceData, type, words }, ...recentData];

      localStorage.setItem("recents", JSON.stringify(recentData));

      let data = await resp.json();
      id = data.id;

      router.push("/table?id=" + id + "&type=" + router.query.type);
    } else {
      console.log("Saving bill:", voiceData, head, template);
      await fetch("/api/add-voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, bill, voiceData, type, words }),
      });
    }

    const itemsToSave = [];
    const localTracker = [];

    for (const row of voiceData) {
      ["from", "destination", "sender", "receiver"].forEach((field) => {
        const value = row[field];

        if (
          value &&
          !saves.find(s => s.text === value && s.type === field) &&
          !localTracker.includes(`${field}-${value}`) // Unique combination tracking
        ) {
          localTracker.push(`${field}-${value}`);

          // Push the data payload object into our collection array
          itemsToSave.push({
            text: value,
            type: field,
            tType: router.query.type
          });
        }
      });
    }

    // 2. Fire exactly ONE network request if there is anything to save
    if (itemsToSave.length > 0) {
      try {
        await fetch("/api/save", { // Change to your bulk endpoint
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ items: itemsToSave })
        });
      } catch (error) {
        console.error("Failed to bulk save items:", error);
      }
    }

    setLoading({ text: "", st: false });
    toast.success("Invoice saved successfully!");
  };

  const getPdf = async () => {
    setLoading({ text: "Generating PDF...", st: true });

    const html = `
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.tailwindcss.com"></script>

  <style>
    body {
      padding: 20px;
    }

    table {
      border-collapse: collapse;
    }
    
    .cursor-row-resize {
      display: none;
    }

    .mtoo td {
  border: 2px solid black;
}
.mtoo th {
  border: 2px solid black;
}
  </style>
</head>

<body>
  ${ref?.current?.outerHTML}
</body>
</html>
`;

    const res = await fetch("/api/pupet", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ html }),
    });

    if (!res.ok) {
      console.log(res?.json());
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    window.open(url, "_blank");

    setLoading({ text: "", st: false });

    toast.success("PDF generated successfully!");
  };

  function get_(x) {
    return x.replace(/<\/?[^>]+(>|$)/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toLowerCase();
  }

  async function getWords() {
    const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: "Return the amount in words, and nothing else, for eg: 1234.7 -> 'one thousand two hundred thirty four rupees and seventy paise only', do not include the single quotes, use indian naming conventions like lakhs and crores, only write paise when there is anything but 0 in the decimal part,  the num is : " + (gt * 1.18),
    });

    console.log(response.text);

    setWords(response?.text?.toUpperCase());
  }

  function tululu(key, val, i) {
    setVoiceData((prevData) => {
      const newData = [...prevData];
      let amt = 0;
      newData[i] = { ...newData[i], [key]: mkeys.includes(key) ? val.replace(/[^0-9.]/g, "").replace(/(\..*?)\..*/g, '$1') : val };
      if (router.query.type == "type3" && bill.t3.fac) {
        newData[i].freight_amount = +(newData[i].rate_per_kg || 0) * +(newData[i].weight || 0);
      }
      newData[i].total_amount = +(newData[i].freight_amount || 0) + +(bill?.t3?.vc ? (newData[i].vehicle_charges || 0) : 0);
      newData.map(a => amt += +a.total_amount);
      if(get_(key) == get_(bill.t3.ec) && newData[i][key].startsWith("RS.")) {
        newData[i].total_amount += +newData[i][key].replace(/\D/g, "");
      }
      setGt(amt);
      return newData;
    });
  }

  const updateSr = () => {
    setVoiceData(prev =>
      prev.map((row, i) => ({
        ...row,
        sr_no: i + 1,
      }))
    );
  };

  useEffect(() => {
    updateSr();
    let amt = 0;
    voiceData.map(a => amt += +a.total_amount);
    setGt(amt);
  }, [voiceData]);

  useEffect(() => {
    let { type, id } = router.query;

    /*window.addEventListener('beforeunload', (event) => {
      // Cancel the event as stated by the standard.
      event.preventDefault();
 
      // Required by some browsers (e.g., Chrome) to trigger the prompt.
      event.returnValue = '';
    });*/

    let sd = JSON.parse(localStorage.getItem("sData") || "{}");
    console.log(sd);

    setDw(sd.dw || {});
    setRh(sd.rh || 80);

    if (type) {
      setHead(types[type]);

      let temp = {};
      types[type].map((tag) => {
        const key = get_(tag.props.children);

        temp[key] = "";
        temp.sr_no = 1;
      }, {});

      setVoiceData([{ ...temp }]);
      setTemplate(temp);
    }

    fetch("/api/get-saved").then(res => res.json()).then(data => {
      let temp = data;
      temp = temp.filter(s => ["from", "destination", "sender", "receiver"].includes(s.type) && (s.tType == router.query.type || !s.tType));
      setSaves(temp);
    });

    if (id) {
      fetch("/api/get-voice?id=" + id).then(res => res.json()).then(data => {
        console.log(data);

        let bill2 = data.bill;
        let temp = data.voiceData;
        delete bill2._id;
        temp = temp.map(v => {
          if (v.hasOwnProperty("_id")) delete v._id;
          return v;
        })
        setVoiceData(temp);
        setBill({ ...bill2, t3: { rpk: bill2.t3?.rpk || false, vc: bill2.t3?.vc || false, fac: bill2.t3?.fac || false, ec: bill2.t3.ec || "", ep: bill2.ep || 0 } });
        setWords(data.words);
        //also set gt
        let amt = 0;
        temp.map(a => amt += +a.total_amount);
        setGt(amt);
      });
    }

    setBill(prev => ({ ...prev, t3: { rpk: router.query.type == "type3" ? prev.t3.rpk : false, vc: router.query.type == "type3" ? prev.t3.vc : false, fac: router.query.type == "type3" ? prev.t3.fac : false, ec: router.query.type != "type2" ? prev.t3.ec : "", ep: router.query.type != "type2" ? prev.t3.ep : 0 } }));
  }, [router.query]);

  if (voiceData.length && head.length && Object.keys(bill).length) {
    return (
      <main className="min-h-screen w-full bg-gradient-to-br from-slate-100 viawhite to-slate-200 text-slate-900 py-10" draggable={false}>
        <div className="w-[95%] mx-auto h-80 px-1/6 flex justify-between items-center">
          <table className="border w-1/4">
            <thead className="border border-black">
              <tr>
                <th className="px-4 flex items-center">
                  GSTIN - <InputBox items={gsts} selected={bill.gst} setSelected={(val) => setBill({ ...bill, gst: val })} />
                </th>
              </tr>
            </thead>
          </table>

          <table className="border w-1/4">
            <thead className="border">
              <tr>
                <th className="px-4">GSTIN - 05EJVPS4650G1ZN</th>
              </tr>
            </thead>

            <tbody className="py-4">
              <tr>
                <td className="px-4">
                  <b>Bill Date - </b>{" "}
                  <input
                    onChange={(e) => setBill({ ...bill, date: e.target.value })}
                    value={bill.date}
                    type="date"
                    className="focus:outline-none pl-1"
                    style={{
                      width: "66% !important",
                      borderWidth: 1.5,
                      borderRadius: 6,
                    }}
                  />
                </td>
              </tr>
              <tr>
                <td className="px-4">
                  <b>Bill No. - </b>{" "}
                  <input
                    onChange={(e) => setBill({ ...bill, code: e.target.value })}
                    value={bill.code}
                    className="focus:outline-none pl-1"
                    style={{
                      width: "66% !important",
                      borderWidth: 1.5,
                      borderRadius: 6,
                    }}
                  />{" "}
                </td>
              </tr>
              <tr>
                <td className="px-4">
                  <b>RCM - </b> NO{" "}
                </td>
              </tr>
              <tr>
                <td className="px-4">
                  <b>STATE - </b> UTTARAKHAND{" "}
                </td>
              </tr>
              <tr>
                <td className="px-4">
                  <b>STATE CODE - </b> 05{" "}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <table
          className="text-xs w-[90%] mx-auto border border-black border-collapse text-center px-1/6 mtoo mb-4 relative"
          border={1}
        >
          <tbody>
            <tr>
              {...head}
              <th className="px-2"> Actions </th>
            </tr>
            {voiceData.map((r, i) => (
              <tr key={i}>
                {head.map((tag, j) => {
                  const o = get_(tag.props.children);

                  if (["from", "destination", "sender", "receiver"].includes(o)) {
                    return <td key={j}>
                      <InputBox
                        com
                        setSelected={(val) => tululu(o, val, i)}
                        selected={r[o]}
                        items={saves.filter(s => s.type == o)}
                      />
                    </td>;
                  }

                  return <td key={j}>
                    <Input
                      value={r[o]}
                      disabled={["sr_no", "total_amount"].includes(o) || (router.query.type == "type3" && (o == "freight_amount") && bill.t3.fac)}
                      idx={i}
                      Key={o}
                      {...{ tululu }}
                    />
                  </td>
                })}
                <td>
                  {voiceData.length > 1 ?
                    <button
                      className="p-1 rounded-full bg-red-500 text-white cursor-pointer"
                      onClick={() => {
                        let m = voiceData.filter((_, k) => k != i);
                        setVoiceData(m);
                      }}
                    >
                      <MinusCircleIcon className="text-white w-6 h-6" />
                    </button> : <></>
                  }
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan={4} rowSpan={bill.igst ? 4 : 5}>
                <span className="flex justify-start items-end text-xs w-full h-full">
                  {/* <span className="h-fit w-fit"> */}
                  ENCL - AS ABOVE
                  {/* </span> */}
                </span>
              </td>
            </tr>
            <tr className="">
              <th colSpan={head.length - 5}>TAXABLE VALUE</th>
              <td>
                {(+gt).toFixed(2)}
              </td>
              <td rowSpan={bill.igst ? 3 : 4} className="h-40">
                <button
                  className="p-1 rounded-full bg-blue-500 text-white cursor-pointer"
                  onClick={function () {
                    setVoiceData([...voiceData, voiceData.at(-1)]);
                  }}
                >
                  <PlusCircleIcon className="text-white w-6 h-6" />
                </button>
              </td>
            </tr>
            {!bill.igst ? (
              <>
                <tr className="">
                  <th colSpan={head.length - 5}>CGST 9%</th>
                  <td>{(gt * 0.09).toFixed(2)}</td>
                </tr>
                <tr className="">
                  <th colSpan={head.length - 5}>SGST 9%</th>
                  <td>{(gt * 0.09).toFixed(2)}</td>
                </tr>
              </>
            ) : (
              <tr className="">
                <th colSpan={head.length - 5}>IGST 18%</th>
                <td>{(gt * 0.18).toFixed(2)}</td>
              </tr>
            )}

            <tr className="">
              <th colSpan={head.length - 5}>GRAND TOTAL</th>
              <td>{(gt * 1.18).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mx-auto w-[90%] flex">
          IGST is {bill.igst ? "YES" : "NO"}
          <Switch
            checked={bill.igst}
            onChange={(checked) => setBill({ ...bill, igst: checked })}
            className={"group relative flex h-7 w-14 cursor-pointer rounded-full ml-4 -mt-1 p-1 " + (!bill.igst ? "bg-black/20" : "bg-blue-700 ")}
          >
            <span
              aria-hidden="true"
              className={"pointer-events-none inline-block size-5 translate-x-0 rounded-full shadow-lg ring-0 transition duration-200 ease-in-out group-data-checked:translate-x-7 " + (!bill.igst ? "bg-gray-500" : "bg-white")}
            />
          </Switch>
        </div>

        {router.query.type === "type3" && <>
          <div className="mx-auto w-[90%] flex">
            Rate / KG is {bill.t3.rpk ? "Present" : "Not Present"}
            <Switch
              checked={bill.t3.rpk}
              onChange={(checked) => {
                setBill({ ...bill, t3: { ...bill.t3, rpk: checked } });
                if (!checked) setBill(prev => ({ ...prev, t3: { ...prev.t3, fac: false } }))
              }}
              className={"group relative flex h-7 w-14 cursor-pointer rounded-full ml-4 -mt-1 p-1 " + (!bill.t3.rpk ? "bg-black/20" : "bg-blue-700 ")}
            >
              <span
                aria-hidden="true"
                className={"pointer-events-none inline-block size-5 translate-x-0 rounded-full shadow-lg ring-0 transition duration-200 ease-in-out group-data-checked:translate-x-7 " + (!bill.t3.rpk ? "bg-gray-500" : "bg-white")}
              />
            </Switch>
          </div>
          <div className="mx-auto w-[90%] flex mt-4">
            Vehicle Charges are {bill.t3.vc ? "Present" : "Not Present"}
            <Switch
              checked={bill.t3.vc}
              onChange={(checked) => setBill({ ...bill, t3: { ...bill.t3, vc: checked } })}
              className={"group relative flex h-7 w-14 cursor-pointer rounded-full ml-4 -mt-1 p-1 " + (!bill.t3.vc ? "bg-black/20" : "bg-blue-700 ")}
            >
              <span
                aria-hidden="true"
                className={"pointer-events-none inline-block size-5 translate-x-0 rounded-full shadow-lg ring-0 transition duration-200 ease-in-out group-data-checked:translate-x-7 " + (!bill.t3.vc ? "bg-gray-500" : "bg-white")}
              />
            </Switch>
          </div>

          {bill.t3.rpk &&
            <div className="mx-auto w-[90%] flex">
              Freight amount is calculated {bill.t3.fac ? "by" : "not by"} R / KG
              <Switch
                checked={bill.t3.fac}
                onChange={(checked) => setBill({ ...bill, t3: { ...bill.t3, fac: checked } })}
                className={"group relative flex h-7 w-14 cursor-pointer rounded-full ml-4 -mt-1 p-1 " + (!bill.t3.fac ? "bg-black/20" : "bg-blue-700 ")}
              >
                <span
                  aria-hidden="true"
                  className={"pointer-events-none inline-block size-5 translate-x-0 rounded-full shadow-lg ring-0 transition duration-200 ease-in-out group-data-checked:translate-x-7 " + (!bill.t3.fac ? "bg-gray-500" : "bg-white")}
                />
              </Switch>
            </div>
          }
        </>
        }
        {router.query.type !== "type2" &&
          <div className="mx-auto w-[90%] flex mt-4 mb-4">
            Extra Column is {bill.t3.ec ? "Present" : "Not Present"}
            <input
              value={bill.t3.ec}
              onChange={(e) => setBill({ ...bill, t3: { ...bill.t3, ec: e.target.value } })}
              className={"group relative flex h-7 w-14 border cursor-pointer rounded-md mx-4 -mt-1 p-1 "}
            /> at position <input className="mx-4" value={bill.t3.ep} type="range" min={0} max={head.length - 1} disabled={!bill.t3.ec} name="ec" onChange={handlePosi} />
          </div>
        }

        <h1 className="text-center text-4xl my-12">Preview Table</h1>

        <div className="w-[95%] mx-auto" ref={ref}>
          <div className="bg-black h-0.5" />

          <div className="w-full px-1/6 flex justify-between items-center my-8" style={{ fontSize: 15, height: 300 }}>
            <table className="border-2 border-black w-[30%]" height={264}>
              <thead className="border-2 border-black">
                <tr>
                  <th className="px-4 h-10 text-left">
                    GSTIN - {bill.gst}
                  </th>
                </tr>
              </thead>

              {/* FIX: Removed the wrapper <div>. The `adds` object already provides the <tbody> */}
              {bill.gst && adds[bill.gst] ? (
                <tbody className="flex flex-col h-full justify-center">
                  {adds[bill.gst].props.children}
                </tbody>
              ) : (
                <tbody>
                  <tr>
                    <td className="px-4 py-2 text-gray-400 italic">No GSTIN Selected</td>
                  </tr>
                </tbody>
              )}
            </table>

            <table className="border-2 border-black w-1/4 my-20" height={264}>
              <thead className="border-2 border-black">
                <tr>
                  <th className="px-4 h-10 text-left">GSTIN - 05EJVPS4650G1ZN</th>
                </tr>
              </thead>

              <div className="flex items-center h-full">
                <tbody className="py-4 flex flex-col h-full justify-center">
                  <tr>
                    <td className="px-4">
                      <b>BILL DATE - </b>{" "}
                      <span style={{ letterSpacing: 1 }}>{bill.date.split("-").reverse().join("/")}</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4">
                      <b>BILL NO - </b>{" "}
                      {bill.code}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4">
                      <b>RCM (Y/N) - </b> NO{" "}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4">
                      <b>STATE - </b> UTTARAKHAND{" "}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4">
                      <b>STATE CODE - </b> 05{" "}
                    </td>
                  </tr>
                </tbody>
              </div>
            </table>
          </div>

          <table
            className="text-xs w-full border-2 border-collapse text-center px-1/6 mtoo mb-4 relative"
            style={{
              tableLayout: "fixed",
              width: "max-content",
              minWidth: "100%",
            }}
          >
            <tbody>
              <tr className="h-12">
                {head.map((tag, j) => {
                  const key = get_(tag.props.children);

                  return (
                    <th
                      key={j}
                      className="relative px-2"
                      style={{
                        width: dw[key] || 60,
                        minWidth: 40,
                      }}
                    >
                      {tag.props.children}

                      <div
                        className="absolute top-0 right-0 h-full w-2 cursor-col-resize select-none"
                        onMouseDown={(e) => startResize(e, key)}
                      />
                    </th>
                  );
                })}
              </tr>
              {voiceData.map((r, i) => (
                <tr
                  key={i}
                  style={{
                    height: rh || 80,
                  }}
                >
                  {head.map((tag, j) => {
                    const o = get_(tag.props.children);
                    let gc = "h-20 min-h-20 px-1 overflow-hidden break-words whitespace-pre-wrap";

                    if (o == "hsn_sac_code") {
                      return <td key={j} className={gc} style={{ width: dw[o] }}>996812</td>
                    }
                    else if (o == "sr_no") {
                      return <td key={j} className={gc + " w-8"}>{voiceData[i][o]}</td>
                    }
                    else if (["freight_amount", "total_amount", "weight", "vehicle_charges"].includes(o)) {
                      return (
                        <td key={j} className={gc} style={{ width: dw[o] }}>
                          {["freight_amount", "total_amount", "vehicle_charges"].includes(o) && `RS. ${parseInt(voiceData[i][o] || 0).toLocaleString("en-IN")} /-`}
                          {o == "weight" && ((router.query.type != "type1") ? voiceData[i][o] + " KG" : "SM")}
                        </td>
                      )
                    }
                    return <td key={j} className={gc} style={{ width: dw[o] }}>{voiceData[i][o] + ((o == "rate_per_kg") ? " /-" : "")}</td>
                  })}
                </tr>
              ))}
              <tr className="h-2 w-full cursor-row-resize">
                <div
                  className="w-full h-2 bg-red-500 opacity-50 cursor-row-resize"
                  onMouseDown={(e) =>
                    startRowResize(e)
                  }
                />
              </tr>
              <tr>
                <td colSpan={4} rowSpan={bill.igst ? 4 : 5} className="h-40">
                  <div className="flex items-end text-xs w-full h-full">
                    <div className="h-4 w-fit">
                      ENCL - AS ABOVE
                    </div>
                  </div>
                </td>
              </tr>
              <tr className="h-14">
                <th colSpan={head.length - 5} className="text-right pr-10">TAXABLE VALUE</th>
                <td>RS. {hasSd(gt).toLocaleString("en-IN")} /-</td>
              </tr>
              {!bill.igst ? (
                <>
                  <tr className="h-14">
                    <th colSpan={head.length - 5} className="text-right pr-10">CGST 9%</th>
                    <td>RS. {hasSd((gt * 0.09).toFixed(2)).toLocaleString("en-IN")} /-</td>
                  </tr>
                  <tr className="h-14">
                    <th colSpan={head.length - 5} className="text-right pr-10">SGST 9%</th>
                    <td>RS. {hasSd((gt * 0.09).toFixed(2)).toLocaleString("en-IN")} /-</td>
                  </tr>
                </>
              ) : (
                <tr className="h-14">
                  <th colSpan={head.length - 5} className="text-right pr-10">IGST 18%</th>
                  <td>RS. {hasSd((gt * 0.18).toFixed(2)).toLocaleString("en-IN")} /-</td>
                </tr>
              )}

              <tr className="h-14">
                <th colSpan={head.length - 5} className="text-right pr-10">GRAND TOTAL</th>
                <td><b>RS. {hasSd((gt + gt * 0.18).toFixed(2)).toLocaleString("en-IN")} /-</b></td>
              </tr>
            </tbody>
          </table>

          <div className="flex justify-between w-full font-bold mt-12" style={{ height: 270 }}>
            <div className="border-2 border-black px-10 flex flex-col justify-between max-w-96 relative h-full">
              <span className="text-xs mt-2" onClick={getWords}>TOTAL AMOUNT IN WORDS -</span>
              <div className="self-center break-words text-balance -mt-10">{words}.</div>
              <div></div>
              <div className="absolute -bottom-4 -mx-10" style={{ fontSize: 10, textAlign: "left" }}>COMPUTER GENERATED BILL</div>
            </div>
            <div className="border-2 border-black px-10 flex flex-col justify-between text-center relative">
              <div className="text-xs block mt-2">E. & O.E <br /> FOR, ADITYA CARGO MOVERS TRANSPORT AND GOODS SERVICE</div>
              <div className="text-xs block">AUTHORISED SIGNATORY</div>
              <div className="self-center absolute -bottom-4" style={{ fontSize: 10, textAlign: "center" }}>CERTIFIED THAT THE PARTICULARS GIVEN ABOVE ARE TRUE AND CORRECT</div>
            </div>
          </div>
        </div>

        <button className="mx-auto px-3 py-2 bg-blue-600 text-white rounded-lg block mt-16 cursor-pointer" onClick={() => save(ref?.current)}>Save</button>
        <button className="mx-auto px-3 py-2 bg-blue-600 text-white rounded-lg block mt-4 cursor-pointer" onClick={() => getPdf(ref?.current)}>Get PDF</button>

        {loading.st && <Loader text={loading.text} />}

        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
      </main>
    );
  } else {
    return <Loader text="Loading..." />;
  }
};

export default Table;
