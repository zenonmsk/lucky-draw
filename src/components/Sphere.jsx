
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Billboard, RoundedBox, Outlines } from '@react-three/drei';
import * as THREE from 'three';

// --- COMPONENT WORD (Giữ nguyên, không cần sửa) ---
function Word({ children, targetPosition, isFaded, isDisabled = false, isWinnerTag = false, ...props }) {
    // ... (Giữ nguyên toàn bộ nội dung component Word như code cũ) ...
    // Code bên trong Word đã có logic tự bay từ ngoài vào, ta tận dụng lại.

    const [hovered, setHovered] = useState(false);
    const groupRef = useRef();
    const bgMatRef = useRef();
    const textMatRef = useRef();
    const currentOpacity = useRef(isFaded ? 0.1 : 1);
    const timeElapsed = useRef(0);

    const startData = useMemo(() => {
        const randomDir = new THREE.Vector3(
            Math.random() - 0.5,
            Math.random() - 0.5,
            Math.random() - 0.5
        ).normalize().multiplyScalar(30 + Math.random() * 20);

        return {
            pos: randomDir,
            speed: 1.5 + Math.random() * 2,
            // Giảm delay trong Word xuống vì ta đã delay việc mount ở cha rồi
            delay: Math.random() * 0.5
        };
    }, []);

    const bgBaseColor = hovered ? "#ff0000" : (isDisabled ? "#1a0505" : "#8b0000");
    const borderColor = hovered ? "#ffffff" : (isDisabled ? "#4a3b3b" : "#ffd700");
    const textColor = hovered ? "#ffffff" : (isDisabled ? "#666666" : "#ffd700");
    const scale = hovered ? 1.15 : 1;

    useFrame((state, delta) => {
        if (groupRef.current) {
            timeElapsed.current += delta;
            if (timeElapsed.current < startData.delay) {
                groupRef.current.position.copy(startData.pos);
            } else {
                groupRef.current.position.lerp(targetPosition, delta * startData.speed);
            }
        }

        let targetOpacity = 1;
        if (isFaded) {
            targetOpacity = isWinnerTag ? 0 : 0.05;
        }
        currentOpacity.current = THREE.MathUtils.lerp(currentOpacity.current, targetOpacity, delta * 5);

        if (bgMatRef.current) {
            bgMatRef.current.opacity = currentOpacity.current;
            const baseEmissiveIntensity = hovered ? 1.5 : (isDisabled ? 0 : 0.2);
            bgMatRef.current.emissiveIntensity = baseEmissiveIntensity * currentOpacity.current;
            bgMatRef.current.color.set(bgBaseColor);
        }

        if (textMatRef.current) {
            textMatRef.current.opacity = currentOpacity.current;
            textMatRef.current.color.set(textColor);
        }
    });

    return (
        <Billboard ref={groupRef} follow={true}>
            <group
                scale={[scale, scale, scale]}
                onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
                onPointerOut={(e) => { setHovered(false); document.body.style.cursor = 'auto'; }}
            >
                <RoundedBox args={[1.0, 0.3, 0.05]} radius={0.08} smoothness={4}>
                    <meshStandardMaterial
                        ref={bgMatRef}
                        color={bgBaseColor}
                        emissive={hovered ? "#ff4500" : (isDisabled ? "#000000" : "#8B0000")}
                        transparent
                        opacity={1}
                        roughness={0.4}
                        metalness={0.6}
                    />
                    <Outlines thickness={hovered ? 0.04 : 0.02} color={borderColor} transparent opacity={isFaded && isWinnerTag ? 0 : (isFaded ? 0.1 : 1)} />
                </RoundedBox>
                <Text
                    position={[0, 0, 0.06]}
                    depthTest={false}
                    anchorX="center"
                    anchorY="middle"
                    fontSize={0.2}
                    fontWeight="bold"
                    {...props}
                >
                    {children}
                    <meshStandardMaterial ref={textMatRef} color={textColor} emissive={hovered ? "#ffffff" : textColor} emissiveIntensity={hovered ? 0.8 : 0.2} transparent opacity={1} />
                </Text>
            </group>
        </Billboard>
    );
}

// --- COMPONENT CLOUD (SỬA LOGIC RENDER TẠI ĐÂY) ---
export default function Cloud({ words, isSpinning, isFaded, winnerIds, onSpinFinish }) {
    const group = useRef();
    const hasFinishedRef = useRef(false);
    const IDLE_SPEED = 0.002;
    const currentSpeed = useRef(IDLE_SPEED);

    // [MỚI] State kiểm soát số lượng mảnh ghép đang hiển thị
    const [visibleCount, setVisibleCount] = useState(0);

    // [MỚI] Hiệu ứng nạp dần mảnh ghép (Progressive Loading)
    useEffect(() => {
        // Reset về 0 khi danh sách words thay đổi hoàn toàn
        setVisibleCount(0);

        const interval = setInterval(() => {
            setVisibleCount((prev) => {
                // Mỗi lần thêm 10 mảnh ghép
                const nextCount = prev + 5;

                // Nếu đã hiển thị hết thì dừng interval
                if (nextCount >= words.length) {
                    clearInterval(interval);
                    return words.length;
                }
                return nextCount;
            });
        }, 60); // Cứ 50ms lại thêm 10 mảnh (Tốc độ nạp)

        return () => clearInterval(interval);
    }, [words]);

    useEffect(() => {
        if (isSpinning) {
            hasFinishedRef.current = false;
        }
    }, [isSpinning]);

    const sphericalWords = useMemo(() => {
        const temp = [];
        const phiSpan = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < words.length; i++) {
            const y = 1 - (i / (words.length - 1)) * 2;
            const radiusAtY = Math.sqrt(1 - y * y);
            const theta = phiSpan * i;
            const x = Math.cos(theta) * radiusAtY;
            const z = Math.sin(theta) * radiusAtY;
            const vector = new THREE.Vector3(x, y, z).multiplyScalar(3.2);
            temp.push([vector, words[i]]);
        }
        return temp;
    }, [words]);

    useFrame((state, delta) => {
        if (!group.current) return;

        // 1. TỐC ĐỘ XOAY
        const targetSpeed = isSpinning ? 0.35 : IDLE_SPEED;
        currentSpeed.current = THREE.MathUtils.lerp(currentSpeed.current, targetSpeed, delta * 0.8);

        // 2. XOAY ĐA TRỤC
        group.current.rotation.y += currentSpeed.current;
        group.current.rotation.x += currentSpeed.current * 0.6;
        group.current.rotation.z += currentSpeed.current * 0.3;

        // 3. LOGIC KẾT THÚC QUAY
        if (!isSpinning && currentSpeed.current < (IDLE_SPEED + 0.005) && !hasFinishedRef.current) {
            hasFinishedRef.current = true;
            const startPositions = {};
            sphericalWords.forEach(([localVector, wordItem]) => {
                if (winnerIds.has(wordItem.MNV)) {
                    const worldVector = localVector.clone().applyEuler(group.current.rotation);
                    startPositions[wordItem.MNV] = [worldVector.x, worldVector.y, worldVector.z];
                }
            });
            if (onSpinFinish) onSpinFinish(startPositions);
        }
    });

    // [MỚI] Cắt mảng sphericalWords dựa trên visibleCount
    // Chỉ render những phần tử đã được phép hiển thị
    const visibleWords = sphericalWords.slice(0, visibleCount);

    return (
        <group ref={group}>
            {visibleWords.map(([pos, wordItem], index) => {
                const isWinner = winnerIds.has(wordItem.MNV);
                return (
                    <Word
                        key={index}
                        targetPosition={pos}
                        isFaded={isFaded}
                        isDisabled={isWinner}
                        isWinnerTag={isWinner}
                    >
                        {wordItem.MNV}
                    </Word>
                );
            })}
        </group>
    );
}