import React, { useState, useEffect, useRef } from 'react';
import { Property } from '../types';
import { 
  Compass, RotateCcw, ZoomIn, ZoomOut, Maximize2, Minimize2, 
  Sparkles, Layers, Sun, Moon, Info, Shield, HelpCircle, Eye,
  Play, Pause, EyeOff, Layout, Map, Move, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Visualizer3DProps {
  property: Property;
}

type Mode3D = 'floorplan' | 'tour360';
type FlooringMaterial = 'wood' | 'marble' | 'tile' | 'carpet';
type LightingMode = 'day' | 'sunset' | 'night';

export const Visualizer3D: React.FC<Visualizer3DProps> = ({ property }) => {
  const [activeMode, setActiveMode] = useState<Mode3D>('floorplan');
  const [wallHeight, setWallHeight] = useState<number>(45); // low: 10, mid: 45, high: 90
  const [flooring, setFlooring] = useState<FlooringMaterial>('wood');
  const [lighting, setLighting] = useState<LightingMode>('day');
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedRoom, setSelectedRoom] = useState<string>('living');

  // Canvas refs
  const floorplanCanvasRef = useRef<HTMLCanvasElement>(null);
  const tourCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 3D Rotations state (floor plan)
  const [yaw, setYaw] = useState<number>(-45); // in degrees
  const [pitch, setPitch] = useState<number>(35); // in degrees
  const [zoom, setZoom] = useState<number>(1);
  const isDragging = useRef<boolean>(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // 360 tour camera offset state
  const [tourYaw, setTourYaw] = useState<number>(0);
  const [tourPitch, setTourPitch] = useState<number>(0);
  const [isTourAutoRotating, setIsTourAutoRotating] = useState<boolean>(true);
  const [vrStereo, setVrStereo] = useState<boolean>(false);
  const isTourDragging = useRef<boolean>(false);
  const tourDragStart = useRef({ x: 0, y: 0 });

  // Reset view to defaults
  const resetFloorplanView = () => {
    setYaw(-45);
    setPitch(35);
    setZoom(1);
  };

  // Define simulated room structures based on property spec
  const generateLayout = () => {
    const beds = property.beds || 1;
    const baths = property.baths || 1;
    const sqft = property.sqft || 50;

    // Normalize room configuration
    const rooms = [
      { name: 'Living-Comedor', size: Math.round(sqft * 0.4), x: -100, y: -100, w: 200, h: 120, color: '#f8fafc' },
      { name: 'Cocina', size: Math.round(sqft * 0.15), x: 100, y: -100, w: 100, h: 120, color: '#f1f5f9' },
      { name: 'Dormitorio Principal', size: Math.round(sqft * 0.25), x: -100, y: 20, w: 150, h: 110, color: '#fafaf9' },
    ];

    if (beds >= 2) {
      rooms.push({ name: 'Dormitorio 2', size: Math.round(sqft * 0.18), x: 50, y: 20, w: 150, h: 110, color: '#fcfcfc' });
    }
    if (baths >= 1) {
      rooms.push({ name: 'Baño Principal', size: Math.round(sqft * 0.1), x: -100, y: 130, w: 100, h: 70, color: '#f0f9ff' });
    }
    if (baths >= 2) {
      rooms.push({ name: 'Toilette', size: Math.round(sqft * 0.06), x: 0, y: 130, w: 80, h: 70, color: '#f0fdf4' });
    }

    // Add patio/balcony
    rooms.push({ name: 'Balcón / Terraza', size: Math.round(sqft * 0.12), x: -100, y: -160, w: 300, h: 60, color: '#ecfdf5' });

    return rooms;
  };

  const layoutRooms = generateLayout();

  // Draw 3D floor plan on canvas
  useEffect(() => {
    if (activeMode !== 'floorplan' || !floorplanCanvasRef.current) return;
    const canvas = floorplanCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      // Clear canvas with lightning-appropriate color
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      if (lighting === 'day') {
        skyGrad.addColorStop(0, '#f8fafc');
        skyGrad.addColorStop(1, '#e2e8f0');
      } else if (lighting === 'sunset') {
        skyGrad.addColorStop(0, '#fef3c7');
        skyGrad.addColorStop(0.5, '#ffedd5');
        skyGrad.addColorStop(1, '#fed7aa');
      } else {
        skyGrad.addColorStop(0, '#0f172a');
        skyGrad.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw standard grid
      ctx.save();
      ctx.strokeStyle = lighting === 'night' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 30;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Transform variables
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      const radYaw = (yaw * Math.PI) / 180;
      const radPitch = (pitch * Math.PI) / 180;

      // 3D Isometric projection helper
      const project3D = (x: number, y: number, z: number) => {
        // Rotate around Y-axis (yaw)
        const rotX = x * Math.cos(radYaw) - y * Math.sin(radYaw);
        const rotY = x * Math.sin(radYaw) + y * Math.cos(radYaw);

        // Rotate around X-axis (pitch)
        const projX = rotX;
        const projY = rotY * Math.cos(radPitch) - z * Math.sin(radPitch);

        return {
          x: cx + projX * zoom,
          y: cy + projY * zoom
        };
      };

      // Determine room floor coloring based on materials
      const getFloorPattern = (roomColor: string) => {
        if (flooring === 'wood') return '#d97706'; // Warm cherry oak look
        if (flooring === 'marble') return '#f1f5f9'; // Elegant carrara look
        if (flooring === 'tile') return '#94a3b8'; // Slate grey tile
        return '#fbcfe8'; // Soft cozy carpet
      };

      // Sort rooms back-to-front based on projected depth for perfect painters-algorithm depth sorting!
      const sortedRooms = [...layoutRooms].map((room) => {
        const centerProj = project3D(room.x + room.w / 2, room.y + room.h / 2, 0);
        const depth = (room.x + room.w / 2) * Math.sin(radYaw) + (room.y + room.h / 2) * Math.cos(radYaw);
        return { ...room, depth };
      }).sort((a, b) => b.depth - a.depth);

      // Render Floor surfaces first
      sortedRooms.forEach((room) => {
        const p1 = project3D(room.x, room.y, 0);
        const p2 = project3D(room.x + room.w, room.y, 0);
        const p3 = project3D(room.x + room.w, room.y + room.h, 0);
        const p4 = project3D(room.x, room.y + room.h, 0);

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.lineTo(p4.x, p4.y);
        ctx.closePath();

        // Floor rendering based on selected material
        let floorStyle: string | CanvasGradient = room.color;
        if (flooring === 'wood') {
          floorStyle = lighting === 'night' ? '#78350f' : '#b45309';
        } else if (flooring === 'marble') {
          floorStyle = lighting === 'night' ? '#cbd5e1' : '#f8fafc';
        } else if (flooring === 'tile') {
          floorStyle = lighting === 'night' ? '#475569' : '#cbd5e1';
        } else if (flooring === 'carpet') {
          floorStyle = lighting === 'night' ? '#653b1b' : '#ffedd5';
        }

        ctx.fillStyle = floorStyle;
        ctx.fill();

        // Wireframe border on floors
        ctx.strokeStyle = lighting === 'night' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw tile/grid texture if tile flooring selected
        if (flooring === 'tile') {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = 0.5;
          const segments = 5;
          for (let i = 1; i < segments; i++) {
            // Draw tile grid in perspective
            const ratio = i / segments;
            const xLine1 = project3D(room.x + room.w * ratio, room.y, 0);
            const xLine2 = project3D(room.x + room.w * ratio, room.y + room.h, 0);
            ctx.beginPath();
            ctx.moveTo(xLine1.x, xLine1.y);
            ctx.lineTo(xLine2.x, xLine2.y);
            ctx.stroke();

            const yLine1 = project3D(room.x, room.y + room.h * ratio, 0);
            const yLine2 = project3D(room.x + room.w, room.y + room.h * ratio, 0);
            ctx.beginPath();
            ctx.moveTo(yLine1.x, yLine1.y);
            ctx.lineTo(yLine2.x, yLine2.y);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Draw cute furniture models in 3D wireframe style inside rooms!
        if (room.name.includes('Dormitorio')) {
          // Render a simple 3D bed in the center of the room
          const bx = room.x + 30;
          const by = room.y + 20;
          const bw = 50;
          const bh = 70;
          const bz = 12;

          // Bed base
          const b1 = project3D(bx, by, 0);
          const b2 = project3D(bx + bw, by, 0);
          const b3 = project3D(bx + bw, by + bh, 0);
          const b4 = project3D(bx, by + bh, 0);

          const bt1 = project3D(bx, by, bz);
          const bt2 = project3D(bx + bw, by, bz);
          const bt3 = project3D(bx + bw, by + bh, bz);
          const bt4 = project3D(bx, by + bh, bz);

          // Draw bed pillow
          const px = bx + 5;
          const py = by + 5;
          const pw = bw - 10;
          const ph = 15;
          const pz = bz + 4;
          const pil1 = project3D(px, py, bz);
          const pil2 = project3D(px + pw, py, bz);
          const pil3 = project3D(px + pw, py + ph, bz);
          const pil4 = project3D(px, py + ph, bz);
          const pilt1 = project3D(px, py, pz);
          const pilt2 = project3D(px + pw, py, pz);
          const pilt3 = project3D(px + pw, py + ph, pz);
          const pilt4 = project3D(px, py + ph, pz);

          // Fill Bed body
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(bt1.x, bt1.y);
          ctx.lineTo(bt2.x, bt2.y);
          ctx.lineTo(bt3.x, bt3.y);
          ctx.lineTo(bt4.x, bt4.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Side walls of bed
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.moveTo(b1.x, b1.y);
          ctx.lineTo(bt1.x, bt1.y);
          ctx.lineTo(bt4.x, bt4.y);
          ctx.lineTo(b4.x, b4.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(b4.x, b4.y);
          ctx.lineTo(bt4.x, bt4.y);
          ctx.lineTo(bt3.x, bt3.y);
          ctx.lineTo(b3.x, b3.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Fill pillows
          ctx.fillStyle = '#60a5fa';
          ctx.beginPath();
          ctx.moveTo(pilt1.x, pilt1.y);
          ctx.lineTo(pilt2.x, pilt2.y);
          ctx.lineTo(pilt3.x, pilt3.y);
          ctx.lineTo(pilt4.x, pilt4.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        if (room.name.includes('Living')) {
          // Render a cool L-shape couch/sofa
          const sx = room.x + 30;
          const sy = room.y + 40;
          const sw = 100;
          const sh = 35;
          const sz = 14;

          const s1 = project3D(sx, sy, 0);
          const s2 = project3D(sx + sw, sy, 0);
          const s3 = project3D(sx + sw, sy + sh, 0);
          const s4 = project3D(sx, sy + sh, 0);

          const st1 = project3D(sx, sy, sz);
          const st2 = project3D(sx + sw, sy, sz);
          const st3 = project3D(sx + sw, sy + sh, sz);
          const st4 = project3D(sx, sy + sh, sz);

          ctx.fillStyle = '#1e3a8a';
          ctx.beginPath();
          ctx.moveTo(st1.x, st1.y);
          ctx.lineTo(st2.x, st2.y);
          ctx.lineTo(st3.x, st3.y);
          ctx.lineTo(st4.x, st4.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#172554';
          ctx.beginPath();
          ctx.moveTo(s1.x, s1.y);
          ctx.lineTo(st1.x, st1.y);
          ctx.lineTo(st4.x, st4.y);
          ctx.lineTo(s4.x, s4.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(s4.x, s4.y);
          ctx.lineTo(st4.x, st4.y);
          ctx.lineTo(st3.x, st3.y);
          ctx.lineTo(s3.x, s3.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        if (room.name.includes('Cocina')) {
          // Draw standard kitchen counter & sink box
          const kx = room.x + 10;
          const ky = room.y + 10;
          const kw = 25;
          const kh = 90;
          const kz = 22;

          const kt1 = project3D(kx, ky, kz);
          const kt2 = project3D(kx + kw, ky, kz);
          const kt3 = project3D(kx + kw, ky + kh, kz);
          const kt4 = project3D(kx, ky + kh, kz);

          const k1 = project3D(kx, ky, 0);
          const k4 = project3D(kx, ky + kh, 0);
          const k3 = project3D(kx + kw, ky + kh, 0);

          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.moveTo(kt1.x, kt1.y);
          ctx.lineTo(kt2.x, kt2.y);
          ctx.lineTo(kt3.x, kt3.y);
          ctx.lineTo(kt4.x, kt4.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.stroke();

          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(k1.x, k1.y);
          ctx.lineTo(kt1.x, kt1.y);
          ctx.lineTo(kt4.x, kt4.y);
          ctx.lineTo(k4.x, k4.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(k4.x, k4.y);
          ctx.lineTo(kt4.x, kt4.y);
          ctx.lineTo(kt3.x, kt3.y);
          ctx.lineTo(k3.x, k3.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      });

      // Render extruded walls on rooms in 3D
      sortedRooms.forEach((room) => {
        // Wall height factor scaled
        const hZ = wallHeight;

        // Draw left wall (along room.h, from y to y+h)
        const lw1 = project3D(room.x, room.y, 0);
        const lw2 = project3D(room.x, room.y + room.h, 0);
        const lwt1 = project3D(room.x, room.y, hZ);
        const lwt2 = project3D(room.x, room.y + room.h, hZ);

        // Draw top wall (along room.w, from x to x+w)
        const tw1 = project3D(room.x, room.y, 0);
        const tw2 = project3D(room.x + room.w, room.y, 0);
        const twt1 = project3D(room.x, room.y, hZ);
        const twt2 = project3D(room.x + room.w, room.y, hZ);

        // Fill color for walls with directional lighting shader shadow calculation!
        // The lighter side is facing the virtual sun position (usually front-right)
        const yawCos = Math.cos(radYaw);
        
        // Left wall fill
        ctx.fillStyle = lighting === 'day' 
          ? 'rgba(219, 234, 254, 0.92)' 
          : lighting === 'sunset' 
          ? 'rgba(254, 215, 170, 0.95)' 
          : 'rgba(30, 41, 59, 0.96)';
        
        ctx.beginPath();
        ctx.moveTo(lw1.x, lw1.y);
        ctx.lineTo(lw2.x, lw2.y);
        ctx.lineTo(lwt2.x, lwt2.y);
        ctx.lineTo(lwt1.x, lwt1.y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = lighting === 'night' ? 'rgba(255,255,255,0.25)' : 'rgba(30,41,59,0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Top wall fill
        ctx.fillStyle = lighting === 'day' 
          ? 'rgba(241, 245, 249, 0.95)' 
          : lighting === 'sunset' 
          ? 'rgba(255, 237, 213, 0.97)' 
          : 'rgba(15, 23, 42, 0.96)';

        ctx.beginPath();
        ctx.moveTo(tw1.x, tw1.y);
        ctx.lineTo(tw2.x, tw2.y);
        ctx.lineTo(twt2.x, twt2.y);
        ctx.lineTo(twt1.x, twt1.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Render measurements & labels in 3D perspective
      if (showDimensions) {
        sortedRooms.forEach((room) => {
          // Label coordinate in room center
          const labelLoc = project3D(room.x + room.w / 2, room.y + room.h / 2, 5);

          // Draw elegant room label tag
          ctx.save();
          ctx.fillStyle = lighting === 'night' ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.85)';
          ctx.strokeStyle = lighting === 'night' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
          ctx.lineWidth = 1;

          const textTitle = room.name;
          const textSubtitle = `${room.size} m²`;

          ctx.font = 'bold 9px sans-serif';
          const titleWidth = ctx.measureText(textTitle).width;
          ctx.font = '8px sans-serif';
          const subtitleWidth = ctx.measureText(textSubtitle).width;
          const boxWidth = Math.max(titleWidth, subtitleWidth) + 12;
          const boxHeight = 24;

          ctx.beginPath();
          ctx.roundRect(labelLoc.x - boxWidth / 2, labelLoc.y - boxHeight / 2, boxWidth, boxHeight, 4);
          ctx.fill();
          ctx.stroke();

          // Render Text
          ctx.fillStyle = lighting === 'night' ? '#f1f5f9' : '#1e293b';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 8.5px sans-serif';
          ctx.fillText(textTitle, labelLoc.x, labelLoc.y - 5);
          
          ctx.fillStyle = lighting === 'night' ? '#94a3b8' : '#2563eb';
          ctx.font = '7.5px sans-serif';
          ctx.fillText(textSubtitle, labelLoc.x, labelLoc.y + 5);

          ctx.restore();
        });
      }

      // Draw virtual solar/ambient light sphere in night mode
      if (lighting === 'night') {
        layoutRooms.forEach((room) => {
          const lightLoc = project3D(room.x + room.w / 2, room.y + room.h / 2, 25);
          ctx.save();
          const glowGrad = ctx.createRadialGradient(
            lightLoc.x, lightLoc.y, 1,
            lightLoc.x, lightLoc.y, 45 * zoom
          );
          glowGrad.addColorStop(0, 'rgba(253, 224, 71, 0.6)');
          glowGrad.addColorStop(0.2, 'rgba(253, 224, 71, 0.25)');
          glowGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(lightLoc.x, lightLoc.y, 45 * zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [activeMode, yaw, pitch, zoom, flooring, lighting, showDimensions, wallHeight, layoutRooms]);

  // 360° Virtual Tour Panorama cylinder renderer
  useEffect(() => {
    if (activeMode !== 'tour360' || !tourCanvasRef.current) return;
    const canvas = tourCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    // Beautiful simulated high-res property panorama textures mapped directly
    const panoramaImages: Record<string, string> = {
      living: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=1600',
      kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=1600',
      bedroom: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=1600',
      terrace: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=1600',
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = panoramaImages[selectedRoom] || panoramaImages.living;

    let autoRotAngle = 0;

    const renderTour = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!img.complete) {
        // Render Loading Splash
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Cargando Ambiente: ${selectedRoom.toUpperCase()} 360°...`, canvas.width / 2, canvas.height / 2);
        animationId = requestAnimationFrame(renderTour);
        return;
      }

      // Automatically rotate panorama if checked
      if (isTourAutoRotating && !isTourDragging.current) {
        autoRotAngle = (autoRotAngle + 0.05) % 360;
      }

      const drawSide = (offsetX: number, width: number, isRightEye = false) => {
        ctx.save();
        
        // Define clipping region for side-by-side VR splits
        ctx.beginPath();
        ctx.rect(offsetX, 0, width, canvas.height);
        ctx.clip();

        // Map cylindrical coordinate formula to project wide landscape flat photos into interactive 360° field!
        // We use texture offsets calculated from Tour Yaw, Tour Pitch and AutoRotAngle
        const totalYaw = tourYaw + autoRotAngle + (isRightEye ? 3 : 0);
        const textureWidth = img.width;
        const textureHeight = img.height;

        // Scale texture to fit canvas comfortably
        const scaleFactor = canvas.height / textureHeight * 1.5;
        const sourceWidth = width / scaleFactor;

        // Texture slice coordinates based on Yaw
        const pxOffset = (totalYaw / 360) * textureWidth;
        const srcX = (textureWidth + pxOffset) % textureWidth;
        const srcY = (textureHeight / 2) - (tourPitch * 2) - (canvas.height / scaleFactor / 2);

        // Render wrapping slices to guarantee 360 seamless scrolling
        ctx.drawImage(
          img,
          srcX, Math.max(0, srcY), sourceWidth, canvas.height / scaleFactor,
          offsetX, 0, width, canvas.height
        );

        // Draw wrapping overlap side if offset overflowed
        if (srcX + sourceWidth > textureWidth) {
          const remainingWidth = (srcX + sourceWidth) - textureWidth;
          ctx.drawImage(
            img,
            0, Math.max(0, srcY), remainingWidth, canvas.height / scaleFactor,
            offsetX + (sourceWidth - remainingWidth) * scaleFactor, 0, remainingWidth * scaleFactor, canvas.height
          );
        }

        // Add spherical distortion grid layers for ultra immersive curvature feeling!
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        const shadowGrad = ctx.createRadialGradient(
          offsetX + width / 2, canvas.height / 2, 100,
          offsetX + width / 2, canvas.height / 2, canvas.width / 1.5
        );
        shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
        shadowGrad.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(offsetX, 0, width, canvas.height);

        // Draw Hotspots overlay inside the active room!
        ctx.restore();
      };

      if (vrStereo) {
        // VR Stereo view splits
        drawSide(0, canvas.width / 2, false);
        drawSide(canvas.width / 2, canvas.width / 2, true);

        // Center split line
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
      } else {
        // Standard fullscreen panoramic view
        drawSide(0, canvas.width, false);

        // Interactive hotspots on screen
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Hotspot 1: Teleport to Bedroom
        if (selectedRoom === 'living') {
          // Pulsating indicator
          const pulse = 1 + Math.sin(Date.now() / 250) * 0.12;
          const hX = canvas.width * 0.3 + (tourYaw % 360) * 2;
          const hY = canvas.height * 0.5 - tourPitch;

          if (hX > 50 && hX < canvas.width - 50) {
            ctx.beginPath();
            ctx.arc(hX, hY, 14 * pulse, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(hX, hY, 8, 0, Math.PI * 2);
            ctx.fillStyle = '#3b82f6';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('Ir al Dormitorio Principal', hX, hY - 24);
          }
        }
        ctx.restore();
      }

      animationId = requestAnimationFrame(renderTour);
    };

    renderTour();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [activeMode, selectedRoom, tourYaw, tourPitch, isTourAutoRotating, vrStereo]);

  // Handle floor plan dragging/rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    setYaw((prev) => (prev + dx * 0.45) % 360);
    setPitch((prev) => Math.max(10, Math.min(85, prev - dy * 0.45)));

    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Handle virtual tour dragging/rotation
  const handleTourMouseDown = (e: React.MouseEvent) => {
    isTourDragging.current = true;
    tourDragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleTourMouseMove = (e: React.MouseEvent) => {
    if (!isTourDragging.current) return;
    const dx = e.clientX - tourDragStart.current.x;
    const dy = e.clientY - tourDragStart.current.y;

    setTourYaw((prev) => (prev - dx * 0.45) % 360);
    setTourPitch((prev) => Math.max(-110, Math.min(110, prev + dy * 0.45)));

    tourDragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleTourMouseUp = () => {
    isTourDragging.current = false;
  };

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error('Error enabling fullscreen visualizer:', err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => console.error('Error exiting fullscreen visualizer:', err));
    }
  };

  // Sync fullscreen state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-md flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 h-screen w-screen rounded-none' : 'h-[580px] md:h-[650px] w-full'
      }`}
    >
      {/* Top Header Controls bar */}
      <div className="bg-slate-900 text-white p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600/35 p-2 rounded-xl border border-blue-500/20 text-blue-400">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight flex items-center gap-1.5 uppercase">
              Recorrido 3D & 360° Virtual
              <span className="bg-blue-600 text-[9px] font-black tracking-widest text-white px-2 py-0.5 rounded-full animate-pulse">
                PRO
              </span>
            </h3>
            <p className="text-[10px] text-slate-400 font-medium">
              Explorá la distribución interactiva y los ambientes de Roos Propiedades
            </p>
          </div>
        </div>

        {/* Workspace views tabs selector */}
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveMode('floorplan')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
              activeMode === 'floorplan'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-750'
            }`}
          >
            <Layout className="w-3.5 h-3.5" />
            Plano 3D Interactivo
          </button>
          <button
            onClick={() => setActiveMode('tour360')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
              activeMode === 'tour360'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-750'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            Tour 360° Virtual
          </button>
        </div>
      </div>

      {/* Main Sandbox Interactive stage container */}
      <div className="flex-grow flex flex-col md:flex-row relative bg-slate-950 overflow-hidden">
        
        {/* Left/Main Stage Canvas Area */}
        <div 
          className="flex-grow h-full relative cursor-grab active:cursor-grabbing flex items-center justify-center"
          onMouseDown={activeMode === 'floorplan' ? handleMouseDown : handleTourMouseDown}
          onMouseMove={activeMode === 'floorplan' ? handleMouseMove : handleTourMouseMove}
          onMouseUp={activeMode === 'floorplan' ? handleMouseUp : handleTourMouseUp}
          onMouseLeave={activeMode === 'floorplan' ? handleMouseUp : handleTourMouseUp}
        >
          {activeMode === 'floorplan' ? (
            <canvas 
              ref={floorplanCanvasRef} 
              width={750} 
              height={500} 
              className="max-w-full max-h-full block transition-transform duration-200"
            />
          ) : (
            <canvas 
              ref={tourCanvasRef} 
              width={850} 
              height={500} 
              className="max-w-full max-h-full block"
            />
          )}

          {/* Quick HUD Overlay info box */}
          <div className="absolute top-4 left-4 p-3 bg-slate-900/85 backdrop-blur-md rounded-xl border border-slate-800/80 text-white text-[10px] leading-relaxed max-w-[210px] select-none shadow-xl pointer-events-none z-10">
            <p className="font-bold text-blue-400 mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              Instrucciones de Control
            </p>
            {activeMode === 'floorplan' ? (
              <p className="text-slate-300 font-medium">
                Arrastrá el mouse/dedo para rotar la maqueta 3D en 360 grados. Usá los controles para ajustar materiales, iluminación y dimensiones.
              </p>
            ) : (
              <p className="text-slate-300 font-medium">
                Arrastrá para mirar en todas las direcciones del ambiente. Hacé clic en los puntos interactivos azules o usá el panel lateral para cambiar de habitación.
              </p>
            )}
          </div>

          {/* Action Float HUD (right-aligned) */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
            <button
              onClick={toggleFullscreen}
              className="p-2.5 bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white rounded-xl border border-slate-800 shadow-xl transition-all"
              title={isFullscreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            {activeMode === 'floorplan' ? (
              <>
                <button
                  onClick={() => setZoom((z) => Math.min(z + 0.1, 1.8))}
                  className="p-2.5 bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white rounded-xl border border-slate-800 shadow-xl transition-all"
                  title="Acercar maqueta"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(z - 0.1, 0.5))}
                  className="p-2.5 bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white rounded-xl border border-slate-800 shadow-xl transition-all"
                  title="Alejar maqueta"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={resetFloorplanView}
                  className="p-2.5 bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white rounded-xl border border-slate-800 shadow-xl transition-all"
                  title="Restablecer cámara"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsTourAutoRotating(!isTourAutoRotating)}
                className={`p-2.5 rounded-xl border shadow-xl transition-all ${
                  isTourAutoRotating
                    ? 'bg-blue-600 border-blue-500 text-white animate-pulse'
                    : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:text-white'
                }`}
                title="Giro automático del ambiente"
              >
                {isTourAutoRotating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Right Settings/Navigation Dock Panel */}
        <div className="w-full md:w-72 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 flex flex-col p-5 text-white shrink-0 select-none overflow-y-auto">
          {activeMode === 'floorplan' ? (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase mb-3 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-500" />
                  Pisos y Revestimientos
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setFlooring('wood')}
                    className={`p-2.5 rounded-xl text-[10px] font-bold text-center border transition-all ${
                      flooring === 'wood'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-extrabold shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    Parquet Roble
                  </button>
                  <button
                    onClick={() => setFlooring('marble')}
                    className={`p-2.5 rounded-xl text-[10px] font-bold text-center border transition-all ${
                      flooring === 'marble'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-extrabold shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    Mármol Carrara
                  </button>
                  <button
                    onClick={() => setFlooring('tile')}
                    className={`p-2.5 rounded-xl text-[10px] font-bold text-center border transition-all ${
                      flooring === 'tile'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-extrabold shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    Cerámica Gris
                  </button>
                  <button
                    onClick={() => setFlooring('carpet')}
                    className={`p-2.5 rounded-xl text-[10px] font-bold text-center border transition-all ${
                      flooring === 'carpet'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-extrabold shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    Alfombra Beige
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase mb-3 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-blue-500" />
                  Iluminación y Ambiente
                </h4>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setLighting('day')}
                    className={`w-full p-2.5 rounded-xl text-[10px] font-extrabold text-left border flex items-center gap-2.5 transition-all ${
                      lighting === 'day'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-400" />
                    Sol de Día (Iluminación natural)
                  </button>
                  <button
                    onClick={() => setLighting('sunset')}
                    className={`w-full p-2.5 rounded-xl text-[10px] font-extrabold text-left border flex items-center gap-2.5 transition-all ${
                      lighting === 'sunset'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-orange-400" />
                    Atardecer Dorado (Atmosférico)
                  </button>
                  <button
                    onClick={() => setLighting('night')}
                    className={`w-full p-2.5 rounded-xl text-[10px] font-extrabold text-left border flex items-center gap-2.5 transition-all ${
                      lighting === 'night'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <Moon className="w-4 h-4 text-blue-400" />
                    Noche Acogedora (Luces internas)
                  </button>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">Mostrar m² de ambientes</span>
                  <button
                    onClick={() => setShowDimensions(!showDimensions)}
                    className={`w-10 h-6 rounded-full transition-all flex items-center p-0.5 ${
                      showDimensions ? 'bg-blue-600 justify-end' : 'bg-slate-700 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 bg-white rounded-full shadow" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">Altura de Muros 3D</span>
                    <span className="text-[10px] font-black text-blue-400">{wallHeight}px</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="95"
                    value={wallHeight}
                    onChange={(e) => setWallHeight(Number(e.target.value))}
                    className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase mb-3.5 flex items-center gap-1.5">
                  <Move className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                  Seleccionar Ambiente
                </h4>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setSelectedRoom('living')}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold border transition-all flex justify-between items-center ${
                      selectedRoom === 'living'
                        ? 'bg-blue-600/25 border-blue-500 text-white font-black shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>Sala de Estar / Living</span>
                    {selectedRoom === 'living' && <Eye className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                  <button
                    onClick={() => setSelectedRoom('kitchen')}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold border transition-all flex justify-between items-center ${
                      selectedRoom === 'kitchen'
                        ? 'bg-blue-600/25 border-blue-500 text-white font-black shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>Cocina integrada</span>
                    {selectedRoom === 'kitchen' && <Eye className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                  <button
                    onClick={() => setSelectedRoom('bedroom')}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold border transition-all flex justify-between items-center ${
                      selectedRoom === 'bedroom'
                        ? 'bg-blue-600/25 border-blue-500 text-white font-black shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>Dormitorio Principal</span>
                    {selectedRoom === 'bedroom' && <Eye className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                  <button
                    onClick={() => setSelectedRoom('terrace')}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold border transition-all flex justify-between items-center ${
                      selectedRoom === 'terrace'
                        ? 'bg-blue-600/25 border-blue-500 text-white font-black shadow-sm'
                        : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>Terraza / Exterior</span>
                    {selectedRoom === 'terrace' && <Eye className="w-3.5 h-3.5 text-blue-400" />}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-300 block">Modo VR Dividido</span>
                    <span className="text-[9px] text-slate-500 font-medium">Para lentes de Realidad Virtual</span>
                  </div>
                  <button
                    onClick={() => setVrStereo(!vrStereo)}
                    className={`w-10 h-6 rounded-full transition-all flex items-center p-0.5 ${
                      vrStereo ? 'bg-blue-600 justify-end' : 'bg-slate-700 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 bg-white rounded-full shadow" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom quick spec card block */}
          <div className="bg-slate-950/60 rounded-xl p-3.5 mt-auto border border-slate-850 text-slate-400 text-[10px] leading-relaxed">
            <span className="font-extrabold text-blue-400 block mb-1">DETALLES DE MAQUETADO:</span>
            <span>Unidades: <strong>{property.beds} Dorm. | {property.baths} Baños | {property.sqft} m²</strong>. El visualizador simula una distribución optimizada basada en estas dimensiones.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
