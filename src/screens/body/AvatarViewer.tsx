
import React, { Suspense, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Canvas, useFrame } from "@react-three/fiber/native";
import { useGLTF } from "@react-three/drei/native";
import { Asset } from "expo-asset";
import { GLTF } from "three-stdlib";
import * as THREE from "three";

const maleModel = require("../../../assets/models/male-avatar.glb");

type AvatarModelProps = {
  gender: "Male" | "Female";
  bodyView: "Front" | "Side" | "Back";
  scale: number;
  rotation: number;
};

function AvatarModel({
  gender,
  bodyView,
  scale,
  rotation,
}: AvatarModelProps) {
  const modelRef = useRef<THREE.Group>(null);

  const modelPath = maleModel;

  const { scene } = useGLTF(modelPath) as GLTF;

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);

  const targetRotation =
    bodyView === "Front"
      ? 0
      : bodyView === "Side"
      ? Math.PI / 2
      : Math.PI;

  useFrame((_, delta) => {
    if (!modelRef.current) return;

    modelRef.current.rotation.y = THREE.MathUtils.damp(
      modelRef.current.rotation.y,
      targetRotation + rotation,
      8,
      delta
    );

    modelRef.current.scale.setScalar(scale);
  });

  return (
    <group ref={modelRef} position={[0, -1.35, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

type Props = {
  gender: "Male" | "Female";
  bodyView: "Front" | "Side" | "Back";
};

export default function AvatarViewer({ gender, bodyView }: Props) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  const lastTouchX = useRef<number | null>(null);
  const pinchDistance = useRef<number | null>(null);

  const handleTouchStart = (event: any) => {
    const touches = event.nativeEvent.touches;

    if (touches.length === 1) {
      lastTouchX.current = touches[0].pageX;
    }

    if (touches.length === 2) {
      const dx = touches[0].pageX - touches[1].pageX;
      const dy = touches[0].pageY - touches[1].pageY;

      pinchDistance.current = Math.sqrt(dx * dx + dy * dy);
    }
  };

  const handleTouchMove = (event: any) => {
    const touches = event.nativeEvent.touches;

    if (touches.length === 1 && lastTouchX.current !== null) {
      const currentX = touches[0].pageX;
      const difference = currentX - lastTouchX.current;

      setRotation((previous) => previous + difference * 0.012);
      lastTouchX.current = currentX;
    }

    if (touches.length === 2 && pinchDistance.current !== null) {
      const dx = touches[0].pageX - touches[1].pageX;
      const dy = touches[0].pageY - touches[1].pageY;

      const newDistance = Math.sqrt(dx * dx + dy * dy);
      const difference = newDistance - pinchDistance.current;

      setScale((previous) =>
        Math.max(0.65, Math.min(1.6, previous + difference * 0.003))
      );

      pinchDistance.current = newDistance;
    }
  };

  const handleTouchEnd = () => {
    lastTouchX.current = null;
    pinchDistance.current = null;
  };

  return (
    <View
      style={styles.container}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 5, 5]} intensity={2} />
        <directionalLight position={[-3, 2, -3]} intensity={1} />

        <Suspense fallback={null}>
          <AvatarModel
            gender={gender}
            bodyView={bodyView}
            scale={scale}
            rotation={rotation}
          />
        </Suspense>
      </Canvas>

      <View style={styles.hint}>
        <Text style={styles.hintText}>
          Drag to rotate • Pinch to zoom
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 420,
    overflow: "hidden",
    borderRadius: 24,
    backgroundColor: "#F1F3FF",
  },
  hint: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  hintText: {
    color: "#526B89",
    fontSize: 11,
    fontWeight: "500",
  },
});
