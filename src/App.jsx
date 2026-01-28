import React, { useState, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as XLSX from 'xlsx';
import Cloud from './components/Sphere';
import ResultGrid from './components/ResultGrid';
import { Trophy, Upload, Play, XCircle, Settings, History, X, RotateCcw } from 'lucide-react';
import { runFireworks } from './utils/fireworks'; // <--- 1. IMPORT HÀM PHÁO HOA
import './App.css';

const App = () => {
  const [data, setData] = useState([]);
  const [winners, setWinners] = useState([]);
  const [currentBatch, setCurrentBatch] = useState([]);
  const [showResultGrid, setShowResultGrid] = useState(false);
  const [spinCount, setSpinCount] = useState(1);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [winnerStartPos, setWinnerStartPos] = useState({});
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const winnerIds = useMemo(() => new Set(winners.map(w => w.MNV)), [winners]);

  // ... (Phần 1. useEffect và 2. handleFileUpload GIỮ NGUYÊN) ...
  useEffect(() => {
    const initialData = Array.from({ length: 150 }, (_, i) => ({
      MNV: Math.floor(10000 + Math.random() * 90000).toString(),
      HoTen: `Nhân viên ${i + 1}`,
      PhongBan: "Khách mời 2026"
    }));
    setData(initialData);
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const excelData = XLSX.utils.sheet_to_json(ws);
      const formattedData = excelData.map(item => ({
        MNV: item.MNV?.toString().padStart(5, '0') || "00000",
        HoTen: item.HoTen || "N/A",
        PhongBan: item.PhongBan || "N/A"
      })).filter(item => item.MNV !== "00000");
      setData(formattedData);
      setWinners([]);
      setShowSettings(false);
     // alert(`Đã nhập thành công ${formattedData.length} mã số!`);
    };
    reader.readAsBinaryString(file);
  };

  // --- LOGIC QUAY SỐ ---
  const drawWinners = () => {
    const availableCandidates = data.filter(item => !winnerIds.has(item.MNV));
    if (availableCandidates.length < spinCount) return alert("Không đủ dữ liệu để quay!");
    if (isProcessing) return;

    setShowSettings(false);
    setShowHistory(false);
    setShowResultGrid(false);
    setWinnerStartPos({});

    setIsProcessing(true);
    setIsSpinning(true);
    setCurrentBatch([]);

    const shuffled = [...availableCandidates].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, spinCount);
    setCurrentBatch(selected);

    setTimeout(() => {
      setIsSpinning(false);
    }, 2500);
  };

  // --- [ĐÃ CẬP NHẬT] CALLBACK KHI DỪNG ---
  const handleSpinStop = (startPositions) => {
    if (isProcessing) {
      // 1. Kích hoạt Pháo hoa NGAY LẬP TỨC
      runFireworks();

      // 2. Cập nhật dữ liệu
      setWinners(prev => [...currentBatch, ...prev]);
      setWinnerStartPos(startPositions);

      // 3. Hiện bảng kết quả (cùng lúc pháo hoa nổ cho đẹp)
      setShowResultGrid(true);

      setIsProcessing(false);
    }
  };

  // ... (Phần closeResult GIỮ NGUYÊN) ...
  const closeResult = () => {
    setShowResultGrid(false);
    setCurrentBatch([]);
    setWinnerStartPos({});
  };
  // --- CHỨC NĂNG RESET ---
  const handleReset = () => {
    if (window.confirm("Bạn có chắc chắn muốn làm mới lại từ đầu?\n\nHành động này sẽ xóa danh sách hiện tại và lịch sử quay số.")) {
      // 1. Tạo lại dữ liệu mẫu (hoặc set rỗng tùy bạn)
      const initialData = Array.from({ length: 200 }, (_, i) => ({
        MNV: Math.floor(10000 + Math.random() * 90000).toString(),
        HoTen: `Nhân viên ${i + 1}`,
        PhongBan: "Khách mời 2026"
      }));

      // 2. Reset toàn bộ state về mặc định
      setData(initialData);
      setWinners([]);
      setCurrentBatch([]);
      setWinnerStartPos({});
      setShowResultGrid(false);
      setIsSpinning(false);
      setIsProcessing(false);
      setSpinCount(1);
      setShowSettings(false);
     // alert("Đã khôi phục về trạng thái ban đầu!");
    }
  };
  return (
    <div className="relative w-full h-screen bg-red-950 text-yellow-500 font-serif overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]">

      {!showResultGrid && (
        <div className="absolute top-0 left-0 w-full z-10 pt-4 pointer-events-none">
          <h1 className="text-4xl lg:text-6xl text-center uppercase font-black tracking-wider text-yellow-400 tet-title">
            Xuân Bính Ngọ 2026
          </h1>
        </div>
      )}

      {/* --- CÁC NÚT MỞ PANEL --- */}
      {!showResultGrid && !isProcessing && !showSettings && (
        <button onClick={() => setShowSettings(true)} className="absolute top-6 left-6 z-20 bg-red-900/80 p-3 rounded-full text-yellow-400 border border-yellow-600 hover:bg-red-800 transition-all shadow-lg">
          <Settings size={28} />
        </button>
      )}

      {!showResultGrid && !isProcessing && !showHistory && (
        <button onClick={() => setShowHistory(true)} className="absolute top-6 right-6 z-20 bg-red-900/80 p-3 rounded-full text-yellow-400 border border-yellow-600 hover:bg-red-800 transition-all shadow-lg">
          <History size={28} />
        </button>
      )}

      {(showSettings || showHistory) && !isProcessing && (
        <div
          className="absolute inset-0 z-25 bg-black/20 cursor-pointer backdrop-blur-[1px]"
          onClick={() => { setShowSettings(false); setShowHistory(false); }}
        />
      )}

      {/* --- PANEL CẤU HÌNH --- */}
      <div className={`tet-title absolute top-24 left-6 bottom-24 w-80 bg-red-900/90 backdrop-blur-md rounded-xl border-2 border-yellow-700 shadow-2xl z-30 transition-transform duration-500 ease-in-out transform flex flex-col ${showSettings ? 'translate-x-0' : '-translate-x-[120%]'}`}>
        <div className="flex justify-between items-center p-4 border-b border-yellow-700/50">
          <h2 className="text-xl font-bold flex items-center gap-2"><Upload size={20} /> Thiết lập</h2>
          <button onClick={() => setShowSettings(false)} className="hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block mb-2 text-sm text-yellow-300">Nhập danh sách (Excel):</label>
            <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="block w-full text-sm text-yellow-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-yellow-600 file:text-red-950 cursor-pointer" />
            <p className="text-xs mt-2 opacity-70">Tổng: <span className="font-bold text-white">{data.length}</span>. Chưa quay: <span className="font-bold text-yellow-300">{data.length - winners.length}</span></p>
          </div>
          <div>
            <label className="block mb-2 text-sm text-yellow-300">Số lượng quay:</label>
            <input type="number" min="1" max="50" value={spinCount} onChange={(e) => setSpinCount(Math.max(1, Number(e.target.value)))} className="w-full p-3 bg-red-950 border-2 border-yellow-700 rounded-lg text-yellow-400 text-xl font-bold text-center focus:outline-none focus:border-yellow-400" />
          </div>
          {/* Nút Reset */}
          <div className="pt-4 border-t border-yellow-700/50">
            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 p-3 bg-red-800/50 hover:bg-red-700 text-red-200 border border-red-700/50 rounded-lg transition-all text-sm font-semibold group"
            >
              <RotateCcw size={18} className="group-hover:-rotate-180 transition-transform duration-500" />
              Làm mới toàn bộ dữ liệu
            </button>
          </div>
        </div>
      </div>

      {/* --- PANEL LỊCH SỬ --- */}
      <div className={`tet-title absolute top-24 right-6 bottom-24 w-80 bg-red-900/90 backdrop-blur-md rounded-xl border-2 border-yellow-700 shadow-2xl z-30 transition-transform duration-500 ease-in-out transform flex flex-col ${showHistory ? 'translate-x-0' : 'translate-x-[120%]'}`}>
        <div className="flex justify-between items-center p-4 border-b border-yellow-700/50">
          <h2 className="text-xl font-bold flex items-center gap-2"><Trophy size={20} /> Lịch sử ({winners.length})</h2>
          <button onClick={() => setShowHistory(false)} className="hover:text-white"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {winners.map((win, idx) => (
            <div key={idx} className="history-item text-yellow-100 flex justify-between items-center animate-fade-in-down">
              <span className="font-bold text-yellow-400 font-mono text-lg">{win.MNV}</span>
              <span className="truncate max-w-[140px] text-right">
                <div className="font-semibold text-sm">{win.HoTen}</div>
                <div className="text-[10px] opacity-70 italic">{win.PhongBan}</div>
              </span>
            </div>
          ))}
          {winners.length === 0 && <p className="text-center opacity-50 italic mt-10">Chưa có dữ liệu</p>}
        </div>
      </div>

      {/* --- SCENE 3D --- */}
      <div className="tet-title absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 11], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <spotLight position={[10, 10, 10]} angle={0.3} intensity={2} />
          <pointLight position={[-10, -10, -10]} intensity={1} />
          <Cloud
            words={data}
            isSpinning={isSpinning}
            isFaded={showResultGrid || showHistory || showSettings}
            winnerIds={winnerIds}
            onSpinFinish={handleSpinStop}
          />
          {showResultGrid && (
            <ResultGrid
              winners={currentBatch}
              startPositions={winnerStartPos}
            />
          )}
        </Canvas>
      </div>

      {/* --- FOOTER BUTTONS --- */}
      <div className="tet-title absolute bottom-10 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-md px-4 text-center">
        {!showResultGrid ? (
          <button
            onClick={drawWinners}
            disabled={isProcessing || (data.length - winners.length) < spinCount}
            className="tet-btn w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:grayscale"
          >
            {isProcessing ? (
              <><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-300"></div> ĐANG QUAY...</>
            ) : (
              <><Play fill="currentColor" size={28} /> QUAY SỐ NGAY</>
            )}
          </button>
        ) : (
          !isProcessing && (
            <button onClick={closeResult}
              className="w-full bg-red-600 hover:bg-red-500 text-white py-4 rounded-full font-bold shadow-lg border-2 border-yellow-400 flex items-center justify-center gap-2 text-xl animate-bounce">
              <XCircle size={28} /> ĐÓNG & TIẾP TỤC
            </button>
          )
        )}
      </div>

      {/* --- OVERLAY ĐANG TÌM MÃ SỐ --- */}
      {!showResultGrid && isProcessing && (
        <div className="tet-title absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full px-4 flex justify-center pointer-events-none">
          <div className="bg-red-950/80 backdrop-blur-md border-2 border-yellow-500/50 shadow-[0_0_50px_rgba(255,215,0,0.3)] rounded-2xl px-10 py-8 animate-fade-in-up">
            <h2 className="text-4xl lg:text-6xl font-black text-yellow-300 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] animate-pulse tet-overlay-text leading-tight text-center">
              ĐANG TÌM <br className="lg:hidden" /> MÃ SỐ MAY MẮN...
            </h2>
          </div>
        </div>
      )}

      {/* --- OVERLAY CHÚC MỪNG --- */}
      {showResultGrid && currentBatch.length > 0 && (
        <div className="tet-title absolute top-10 inset-x-0 text-center pointer-events-none z-50">
          <h2 className="text-5xl lg:text-7xl font-black text-yellow-300 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] animate-pulse tet-overlay-text">
            CHÚC MỪNG
          </h2>
        </div>
      )}

    </div>
  );
};

export default App;

// // import { Canvas } from '@react-three/fiber';
// // import * as XLSX from 'xlsx';
// // import Cloud from './components/Sphere';
// // import { Trophy, Upload, Play } from 'lucide-react';

// // const App = () => {
// //   const [data, setData] = useState([]); // Danh sách gốc
// //   const [winners, setWinners] = useState([]); // Danh sách trúng giải
// //   const [spinCount, setSpinCount] = useState(1);
// //   const [isSpinning, setIsSpinning] = useState(false);

// //   // Khởi tạo 200 mã ngẫu nhiên nếu chưa có dữ liệu
// //   useEffect(() => {
// //     const initialData = Array.from({ length: 200 }, (_, i) => ({
// //       MNV: Math.random().toString(36).substring(2, 7).toUpperCase(),
// //       HoTen: "Khách mời",
// //       PhongBan: "Tết 2026"
// //     }));
// //     setData(initialData);
// //   }, []);

// //   const handleFileUpload = (e) => {
// //     const file = e.target.files[0];
// //     const reader = new FileReader();
// //     reader.onload = (evt) => {
// //       const bstr = evt.target.result;
// //       const wb = XLSX.read(bstr, { type: 'binary' });
// //       const wsname = wb.SheetNames[0];
// //       const ws = wb.Sheets[wsname];
// //       const excelData = XLSX.utils.sheet_to_json(ws);

// //       const formattedData = excelData.map(item => ({
// //         MNV: item.MNV?.toString() || "00000",
// //         HoTen: item.HoTen || "N/A",
// //         PhongBan: item.PhongBan || "N/A"
// //       }));
// //       setData(formattedData);
// //     };
// //     reader.readAsBinaryString(file);
// //   };

// //   const drawWinners = () => {
// //     if (data.length < spinCount) return alert("Hết dữ liệu để quay!");
// //     setIsSpinning(true);

// //     setTimeout(() => {
// //       const shuffled = [...data].sort(() => 0.5 - Math.random());
// //       const selected = shuffled.slice(0, spinCount);

// //       setWinners(prev => [...selected, ...prev].slice(0, 50)); // Giữ tối đa 50 người
// //       setData(prev => prev.filter(d => !selected.find(s => s.MNV === d.MNV)));
// //       setIsSpinning(false);
// //     }, 2000);
// //   };

// //   return (
// //     <div className="min-h-screen bg-red-900 text-yellow-400 font-serif p-8 bg-[url('https://www.transparenttextures.com/patterns/oriental-tiles.png')]">
// //       <h1 className="text-5xl text-center mb-8 uppercase font-bold shadow-yellow-500 text-shadow-lg">
// //         🎊 Chúc Mừng Năm Mới Bính Ngọ 2026 🎊
// //       </h1>

// //       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
// //         {/* Cột trái: Điều khiển */}
// //         <div className="bg-red-800 p-6 rounded-lg border-4 border-yellow-600 shadow-2xl">
// //           <h2 className="text-2xl mb-4 flex items-center gap-2"><Upload /> Cài đặt</h2>
// //           <input type="file" onChange={handleFileUpload} className="mb-4 block w-full text-sm text-yellow-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-yellow-600 file:text-red-900 hover:file:bg-yellow-500 cursor-pointer" />

// //           <div className="mt-6">
// //             <label className="block mb-2">Số lượt quay mỗi lần:</label>
// //             <input type="number" value={spinCount} onChange={(e) => setSpinCount(Number(e.target.value))} className="w-full p-2 bg-red-900 border border-yellow-600 rounded text-yellow-400 focus:outline-none" />
// //           </div>

// //           <button onClick={drawWinners} disabled={isSpinning} className="w-full mt-8 bg-yellow-600 hover:bg-yellow-500 text-red-900 font-bold py-4 rounded-full flex items-center justify-center gap-2 text-xl transition-transform active:scale-95 shadow-lg">
// //             <Play fill="currentColor" /> {isSpinning ? "Đang quay..." : "KHAI XUÂN QUAY SỐ"}
// //           </button>
// //         </div>

// //         {/* Cột giữa: Quả cầu 3D */}
// //         <div className="h-[500px] relative border-2 border-yellow-700/30 rounded-full">
// //           <Canvas camera={{ position: [0, 0, 8], fov: 35 }}>
// //             <ambientLight intensity={1} />
// //             <pointLight position={[10, 10, 10]} />
// //             <Cloud words={data} />
// //           </Canvas>
// //           {isSpinning && (
// //             <div className="absolute inset-0 flex items-center justify-center bg-red-900/40 animate-pulse">
// //               <span className="text-4xl font-bold animate-bounce text-yellow-200">ĐANG CHỌN LỘC...</span>
// //             </div>
// //           )}
// //         </div>

// //         {/* Cột phải: Danh sách trúng giải */}
// //         <div className="bg-red-800 p-6 rounded-lg border-4 border-yellow-600 shadow-2xl h-[500px] overflow-y-auto">
// //           <h2 className="text-2xl mb-4 flex items-center gap-2 sticky top-0 bg-red-800 py-2"><Trophy /> Danh sách nhận lộc ({winners.length})</h2>
// //           <div className="grid grid-cols-1 gap-2">
// //             {winners.map((win, idx) => (
// //               <div key={idx} className="bg-yellow-600 text-red-900 p-3 rounded-md flex justify-between items-center animate-fade-in-down shadow-inner border border-red-900">
// //                 <div className="font-bold">{win.MNV}</div>
// //                 <div className="text-right">
// //                   <p className="text-sm font-bold">{win.HoTen}</p>
// //                   <p className="text-[10px] uppercase opacity-80">{win.PhongBan}</p>
// //                 </div>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default App;
//   // // 1. Khởi tạo dữ liệu mặc định (200 mảnh ghép)
//   // const [data, setData] = useState(Array.from({ length: 200 }, (_, i) => ({
//   //   MNV: `${i + 100}`,
//   //   HoTen: "Người dùng ẩn danh",
//   //   PhongBan: "Nội bộ"
//   // })));

//   // const [winners, setWinners] = useState([]);
//   // const [drawing, setDrawing] = useState(false);
//   // const [count, setCount] = useState(1);

//   // // 2. Cấu hình động cho quả cầu
//   // const [config, setConfig] = useState({
//   //   radius: 7,
//   //   baseSpeed: 0.005,
//   //   spinSpeed: 0.35,
//   //   nodeColor: "#D40000",
//   //   winnerColor: "#FFD700",
//   //   fontSize: 0.18,
//   //   sphereOpacity: 1
//   // });

//   // // 3. Tính toán vị trí Camera dựa trên bán kính quả cầu (Radius * 2.5 là khoảng cách an toàn)
//   // const cameraZ = useMemo(() => config.radius * 2.5, [config.radius]);

//   // const handleUpload = async (e) => {
//   //   const file = e.target.files[0];
//   //   if (file) {
//   //     const res = await parseExcel(file);
//   //     setData(res);
//   //   }
//   // };

//   // const draw = () => {
//   //   if (drawing || data.length === 0) return;
//   //   setDrawing(true);

//   //   // Giả lập thời gian quay số 3 giây
//   //   setTimeout(() => {
//   //     // Lọc những người chưa trúng
//   //     const pool = data.filter(d => !winners.find(w => w.MNV === d.MNV));
//   //     if (pool.length === 0) {
//   //       alert("Tất cả mọi người trong danh sách đã trúng giải!");
//   //       setDrawing(false);
//   //       return;
//   //     }

//   //     // Chọn ngẫu nhiên theo số lượng lượt quay
//   //     const luckyOnes = pool.sort(() => 0.5 - Math.random()).slice(0, count);

//   //     setWinners(prev => [...luckyOnes, ...prev].slice(0, 50));
//   //     setDrawing(false);

//   //     // Hiệu ứng pháo hoa khi có kết quả
//   //     confetti({
//   //       particleCount: 150,
//   //       spread: 70,
//   //       origin: { y: 0.6 },
//   //       colors: [config.winnerColor, config.nodeColor]
//   //     });
//   //   }, 3000);
//   // };

//   // return (
//   //   <div className="h-screen bg-[#2a0000] text-yellow-400 flex flex-col p-4 font-sans overflow-hidden">
//   //     <header className="text-center mb-4">
//   //       <h1 className="text-4xl font-bold uppercase tracking-tighter drop-shadow-[0_2px_10px_rgba(255,215,0,0.5)]">
//   //         🧧 QUAY SỐ TẾT BÍNH NGỌ 2026 🧧
//   //       </h1>
//   //     </header>

//   //     <div className="flex-1 grid grid-cols-12 gap-4 overflow-hidden">
//   //       {/* KHU VỰC QUẢ CẦU 3D */}
//   //       <div className="col-span-8 bg-black/40 rounded-3xl border-2 border-yellow-600 relative overflow-hidden">
//   //         <Canvas camera={{ position: [0, 0, 35], fov: 50 }}>
//   //           <ambientLight intensity={0.7} />
//   //           <pointLight position={[10, 10, 10]} />
//   //           <LuckySphere
//   //             data={data}
//   //             drawing={drawing}
//   //             winners={winners}
//   //             config={config}
//   //           />
//   //         </Canvas>
//   //         {/* Badge hiển thị tổng số lượng */}
//   //         <div className="absolute bottom-4 left-6 bg-red-900/80 px-4 py-1 rounded-full border border-yellow-500 text-xs">
//   //           Tổng cộng: <strong>{data.length}</strong> mã số
//   //         </div>
//   //       </div>
//   //       {/* <div className="col-span-8 bg-black/30 rounded-3xl border-2 border-yellow-600/50 relative shadow-2xl">
//   //         <Canvas camera={{ position: [0, 0, cameraZ], fov: 50 }}>
//   //           <ambientLight intensity={0.8} />
//   //           <pointLight position={[10, 10, 10]} intensity={1.5} />
          
//   //           <LuckySphere
//   //             data={data}
//   //             drawing={drawing}
//   //             winners={winners}
//   //             config={config}
//   //           />
//   //         </Canvas>

//   //         <div className="absolute bottom-4 left-6 bg-red-900/80 px-4 py-1 rounded-full border border-yellow-500 text-xs">
//   //           Tổng cộng: <strong>{data.length}</strong> mã số
//   //         </div>
//   //       </div> */}

//   //       {/* CỘT ĐIỀU KHIỂN & KẾT QUẢ */}
//   //       <div className="col-span-4 space-y-4 flex flex-col overflow-hidden">

//   //         {/* 1. Nhập liệu & Quay số */}
//   //         <div className="bg-red-950/80 p-5 rounded-2xl border border-yellow-700 shadow-xl">
//   //           <div className="flex items-center gap-2 mb-3 text-yellow-500 font-bold">
//   //             <Upload size={18} /> <span>DỮ LIỆU & QUAY SỐ</span>
//   //           </div>
//   //           <input
//   //             type="file"
//   //             onChange={handleUpload}
//   //             accept=".xlsx, .xls"
//   //             className="block w-full text-xs mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-yellow-600 file:text-red-900 file:font-bold hover:file:bg-yellow-500 cursor-pointer"
//   //           />

//   //           <div className="flex gap-2">
//   //             <div className="flex flex-col grow">
//   //               <label className="text-[10px] mb-1 opacity-70">SỐ LƯỢT QUAY/LẦN</label>
//   //               <input
//   //                 type="number" min="1" max="10"
//   //                 value={count}
//   //                 onChange={e => setCount(Math.max(1, parseInt(e.target.value) || 1))}
//   //                 className="w-full bg-red-900 border border-yellow-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-yellow-400"
//   //               />
//   //             </div>
//   //             <button
//   //               onClick={draw}
//   //               disabled={drawing}
//   //               className={`flex-[2] mt-5 flex items-center justify-center gap-2 font-bold py-2 rounded-xl transition-all shadow-lg uppercase ${drawing ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-yellow-600 to-yellow-400 text-red-950 hover:scale-105 active:scale-95'}`}
//   //             >
//   //               <PlayCircle size={20} /> {drawing ? 'Đang quay...' : 'Quay ngay'}
//   //             </button>
//   //           </div>
//   //         </div>

//   //         {/* 2. Cấu hình động */}
//   //         <div className="p-4 bg-red-900/40 rounded-2xl border border-yellow-700/50 space-y-3 text-[11px]">
//   //           <div className="flex items-center gap-2 font-bold border-b border-yellow-700/50 pb-2 mb-2">
//   //             <Settings size={14} /> <span>CẤU HÌNH QUẢ CẦU</span>
//   //           </div>

//   //           <div className="grid grid-cols-2 gap-4">
//   //             <div>
//   //               <label className="block mb-1 opacity-80 text-[10px]">BÁN KÍNH: {config.radius}</label>
//   //               <input type="range" min="4" max="10" step="0.5" value={config.radius}
//   //                 onChange={(e) => setConfig({ ...config, radius: parseFloat(e.target.value) })} className="w-full h-1 bg-red-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
//   //             </div>
//   //             <div>
//   //               <label className="block mb-1 opacity-80 text-[10px]">TỐC ĐỘ: {config.spinSpeed}</label>
//   //               <input type="range" min="0.1" max="1" step="0.05" value={config.spinSpeed}
//   //                 onChange={(e) => setConfig({ ...config, spinSpeed: parseFloat(e.target.value) })} className="w-full h-1 bg-red-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
//   //             </div>
//   //           </div>

//   //           <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg">
//   //             <div className="flex items-center gap-2">
//   //               <input type="color" value={config.nodeColor}
//   //                 onChange={(e) => setConfig({ ...config, nodeColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-none bg-transparent" />
//   //               <span className="opacity-70">Màu nền</span>
//   //             </div>
//   //             <div className="flex items-center gap-2">
//   //               <input type="color" value={config.winnerColor}
//   //                 onChange={(e) => setConfig({ ...config, winnerColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-none bg-transparent" />
//   //               <span className="opacity-70">Màu chữ</span>
//   //             </div>
//   //           </div>
//   //         </div>

//   //         {/* 3. Danh sách trúng giải */}
//   //         <div className="flex-1 bg-black/40 rounded-2xl border border-yellow-700 p-4 overflow-hidden flex flex-col shadow-inner">
//   //           <h2 className="font-bold text-lg mb-3 border-b border-yellow-700/30 pb-2 flex items-center gap-2">
//   //             <Trophy size={18} className="text-yellow-500" />
//   //             <span className="italic uppercase tracking-widest">KẾT QUẢ MAY MẮN</span>
//   //           </h2>
//   //           <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
//   //             {winners.length === 0 ? (
//   //               <div className="text-center py-10 opacity-30 text-xs italic">Chưa có ai trúng giải...</div>
//   //             ) : (
//   //               winners.map((w, i) => (
//   //                 <div key={`${w.MNV}-${i}`} className="bg-gradient-to-r from-yellow-600 to-yellow-400 text-red-950 px-3 py-2 rounded-lg font-bold flex justify-between items-center animate-fade-in shadow-md">
//   //                   <div className="flex flex-col">
//   //                     <span className="text-xs font-black tracking-widest">{w.MNV}</span>
//   //                     <span className="text-[10px] uppercase opacity-80 truncate max-w-[120px]">{w.HoTen}</span>
//   //                   </div>
//   //                   <span className="text-[10px] bg-red-900 text-white px-2 py-0.5 rounded-full">{w.PhongBan}</span>
//   //                 </div>
//   //               ))
//   //             )}
//   //           </div>
//   //         </div>

//   //       </div>
//   //     </div>
//   //   </div>
//   // );
// //}

// //export default App;