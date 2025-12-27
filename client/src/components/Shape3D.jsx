import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Shape3D = ({ shape, isSelected, material }) => {
  const meshRef = useRef();

  // Create geometry based on shape type
  const getGeometry = () => {
    switch (shape.type) {
      case 'box':
        return <boxGeometry args={[shape.params.width, shape.params.height, shape.params.depth]} />;
      case 'sphere':
        return <sphereGeometry args={[shape.params.radius, shape.params.widthSegments, shape.params.heightSegments]} />;
      case 'cylinder':
        return <cylinderGeometry args={[shape.params.radiusTop, shape.params.radiusBottom, shape.params.height, shape.params.radialSegments]} />;
      case 'cone':
        return <coneGeometry args={[shape.params.radius, shape.params.height, shape.params.radialSegments]} />;
      case 'torus':
        return <torusGeometry args={[shape.params.radius, shape.params.tube, shape.params.radialSegments, shape.params.tubularSegments]} />;
      case 'plane':
        return <planeGeometry args={[shape.params.width, shape.params.height]} />;
      default:
        return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  // Update material properties
  const getMaterial = () => {
    const mat = new THREE.MeshStandardMaterial({
      color: shape.color || '#ffffff',
      opacity: material?.opacity || 1,
      transparent: material?.opacity < 1,
      metalness: material?.metalness || 0.5,
      roughness: material?.roughness || 0.5,
    });

    if (isSelected) {
      mat.emissive = new THREE.Color(0x4444ff);
      mat.emissiveIntensity = 0.2;
    }

    return mat;
  };

  return (
    <mesh
      ref={meshRef}
      position={shape.position}
      rotation={shape.rotation}
      scale={shape.scale}
      castShadow
      receiveShadow
    >
      {getGeometry()}
      <primitive object={getMaterial()} attach="material" />
    </mesh>
  );
};

export default Shape3D;
