'use client'

import { useRef, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF, Center, Environment } from '@react-three/drei'
import * as THREE from 'three'

interface ModelProps {
    url: string
    color?: string
}

function Model({ url, color = '#661822' }: ModelProps) {
    const { scene } = useGLTF(url)
    const group = useRef<THREE.Group>(null)

    // Clone so multiple Canvas instances don't fight over the same THREE.js object
    const cloned = useMemo(() => scene.clone(true), [scene])

    cloned.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh
            mesh.material = new THREE.MeshStandardMaterial({
                color: color,
                metalness: 0.2,
                roughness: 0.4,
            })
        }
    })

    return (
        <group ref={group} dispose={null} rotation={[0, 0, 0]}>
            <primitive object={cloned} />
        </group>
    )
}

interface Logo3DProps {
    isLight?: boolean
    className?: string
}

export function Logo3D({ isLight = false, className = '' }: Logo3DProps) {
    const color = isLight ? '#F2F0EF' : '#661822'

    return (
        <div
            className={`relative flex items-center justify-center ${className}`}
            style={{ width: '140px', height: '100px', clipPath: 'inset(0px 0px 14px 0px)' }}
        >
            <Canvas
                camera={{ position: [0, 0, 5.5], fov: 40 }}
                style={{ pointerEvents: 'none' }} // Ensure it doesn't block clicks on the link
            >
                <ambientLight intensity={1.8} />
                <directionalLight position={[10, 10, 5]} intensity={1.5} />
                <directionalLight position={[-10, 10, -5]} intensity={0.5} />
                <Center>
                    <Model url="/Logo_deer_lightobj.glb" color={color} />
                </Center>
                <Environment preset="city" />
            </Canvas>
        </div>
    )
}

// Preload the model
useGLTF.preload('/Logo_deer_lightobj.glb')
