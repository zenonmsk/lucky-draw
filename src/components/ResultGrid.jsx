
import React, { useMemo } from 'react';
import { Text, Plane } from '@react-three/drei';
import { useTransition, animated, config } from '@react-spring/three';
import { useThree } from '@react-three/fiber';

const AnimatedGroup = animated.group;

export default function ResultGrid({ winners, startPositions = {} }) {
    const { width: vpW, height: vpH } = useThree((state) => state.viewport);
    const total = winners.length;

    const layout = useMemo(() => {
        let maxCols = 5;
        console.log('Total winners:', total);

        // --- 1. LOGIC CHIA CỘT MỚI ---
        if (total <= 4) maxCols = total;
        else if (total <= 10) maxCols = 4;
        else if (total <= 30) maxCols = 5;
        else maxCols = 10;

        const rows = Math.ceil(total / maxCols);

        // --- 2. TĂNG KHOẢNG CÁCH DÒNG (Theo thông số bạn gửi) ---
        // Sử dụng hệ số 0.4 (ngang) và 0.3 (dọc)
        const xSpacing = (vpW * 0.4) / maxCols;
        const ySpacing = (vpH * 0.3) / rows;

        // --- 3. GIẢM CỠ CHỮ ---
        // Hệ số 0.15 và 0.3
        let baseSize = Math.min(xSpacing * 0.15, ySpacing * 0.3);

        // Giới hạn Max size xuống 0.35
        baseSize = Math.min(baseSize, 0.35);

        // Tính toán căn giữa
        const gridHeight = (rows - 1) * ySpacing;
        const startY = (gridHeight / 2) + 0.2; // Đẩy lên 0.2

        return { maxCols, xSpacing, ySpacing, baseSize, startY };
    }, [total, vpW, vpH]);

    const transitions = useTransition(winners, {
        // Giữ logic bay từ quả cầu (startPositions) nếu có, kết hợp với logic mặc định
        from: (item) => {
            const startPos = startPositions[item.MNV];
            return {
                position: startPos ? startPos : [0, 0, -5],
                scale: [0, 0, 0],
                opacity: 0
            };
        },
        enter: (item, i) => {
            const { maxCols, xSpacing, ySpacing, startY } = layout;
            const row = Math.floor(i / maxCols);
            const col = i % maxCols;
            const finalRows = Math.ceil(total / maxCols);
            const isLastRow = (row === finalRows - 1);
            const colsInThisRow = isLastRow ? (total % maxCols || maxCols) : maxCols;

            const posX = (col - (colsInThisRow - 1) / 2) * xSpacing;
            const posY = startY - (row * ySpacing);

            return {
                position: [posX, posY, 7],
                scale: [1, 1, 1],
                opacity: 1,
                delay: i * 30,
                config: config.wobbly // Sử dụng hiệu ứng wobbly như code bạn gửi
            };
        },
        leave: { position: [0, -10, 0], scale: [0, 0, 0], opacity: 0 },
        keys: item => item.MNV
    });

    return (
        <group>
            <Plane args={[vpW, vpH]} position={[0, 0, 6]}>
                <meshBasicMaterial color="#000000" transparent opacity={0.75} />
            </Plane>

            {transitions((style, item) => (
                <AnimatedGroup {...style} key={item.MNV}>

                    {/* --- 4. THU GỌN KHOẢNG CÁCH NỘI BỘ (Compact) --- */}

                    {/* MÃ SỐ */}
                    <Text
                        position={[0, 0.08, 0]} // Vị trí mới: 0.08
                        fontSize={layout.baseSize}
                        fontWeight="bold"
                        anchorX="center"
                        anchorY="middle"
                        outlineWidth={layout.baseSize * 0.06}
                        outlineColor="#550000"
                        renderOrder={999}
                        depthTest={false}
                    >
                        {item.MNV}
                        <meshStandardMaterial color="#FFD700" emissive="#FF4500" emissiveIntensity={0.8} />
                    </Text>

                    {/* HỌ TÊN */}
                    <Text
                        position={[0, -0.15, 0]} // Vị trí mới: -0.1
                        fontSize={layout.baseSize * 0.45}
                     //   font="https://fonts.gstatic.com/s/charm/v11/7cHmv4oii5K0MdY8Rw.woff"
                        fontWeight="bold"
                        anchorX="center"
                        anchorY="middle"
                        maxWidth={layout.xSpacing * 0.75}
                        textAlign="center"
                        renderOrder={999}
                        depthTest={false}
                    >
                        {item.HoTen || 'Khách mời'}
                        <meshStandardMaterial color="#FFFFFF" />
                    </Text>

                    {/* PHÒNG BAN */}
                    <Text
                        position={[0, -0.3, 0]} // Vị trí mới: -0.25
                        fontSize={layout.baseSize * 0.3}
                        anchorX="center"
                        anchorY="middle"
                        maxWidth={layout.xSpacing * 0.95}
                        textAlign="center"
                        renderOrder={999}
                        depthTest={false}
                    >
                        {item.PhongBan || 'Tết 2026'}
                        <meshStandardMaterial color="#FFE4B5" opacity={0.8} transparent />
                    </Text>

                </AnimatedGroup>
            ))}
        </group>
    );
}
