'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// El orden DEBE coincidir con el orden en que subiste las fotos a targets.mind
// El orden DEBE coincidir con el orden en que subiste las fotos a targets.mind
const CUBE_TARGETS = [
  { code: 'PAM-JAG-001', label: 'Jaguar', slug: 'jaguar' },        // 0
  { code: 'PAM-GUA-001', label: 'Guacamaya roja' },                // 1
  { code: 'PAM-TOR-001', label: 'Tortuga laúd' },                  // 2
  { code: 'PAM-AXO-001', label: 'Ajolote mexicano' },              // 3
  { code: 'PAM-LOB-001', label: 'Lobo mexicano' },                 // 4
  { code: 'PAM-MON-001', label: 'Mono aullador negro' },           // 5
  { code: 'PAM-VAQ-001', label: 'Vaquita marina' },                // 6
  { code: 'PAM-TLA-001', label: 'Tlacuache común' },               // 7
  { code: 'PAM-COL-001', label: 'Colibrí pico ancho' },            // 8
  { code: 'PAM-TAP-001', label: 'Tapir centroamericano' },         // 9
  { code: 'PAM-AGU-001', label: 'Águila arpía' },                  // 10
  { code: 'PAM-TGO-001', label: 'Tortuga golfina' },               // 11
  { code: 'PAM-COC-001', label: 'Cocodrilo de río' },              // 12
  { code: 'PAM-COA-001', label: 'Coatí de nariz blanca' },         // 13
  { code: 'PAM-MAP-001', label: 'Mapache común' },                 // 14
  { code: 'PAM-IGV-001', label: 'Iguana verde' },                  // 15
  { code: 'PAM-CEN-001', label: 'Cenzontle' },                     // 16
  { code: 'PAM-GAR-001', label: 'Garza blanca' },                  // 17
  { code: 'PAM-ARD-001', label: 'Ardilla gris mexicana' },         // 18
  { code: 'PAM-ZOP-001', label: 'Zopilote común' },                // 19
  { code: 'PAM-PEL-001', label: 'Pelícano pardo' },                // 20
  { code: 'PAM-OCE-001', label: 'Ocelote' },                       // 21
  { code: 'PAM-MAN-001', label: 'Manatí del Caribe' },             // 22
  { code: 'PAM-BER-001', label: 'Berrendo peninsular' },           // 23
  { code: 'PAM-ARE-001', label: 'Águila real' },                   // 24
  { code: 'PAM-QUE-001', label: 'Quetzal centroamericano' },       // 25
  { code: 'PAM-TEP-001', label: 'Teporingo' },                     // 26
  { code: 'PAM-PER-001', label: 'Perrito llanero mexicano' },      // 27
  { code: 'PAM-COT-001', label: 'Cotorra serrana occidental' },    // 28
  { code: 'PAM-TCA-001', label: 'Tortuga carey' },                 // 29
  { code: 'PAM-MAR-001', label: 'Mono araña centroamericano' },    // 30
  { code: 'PAM-OSO-001', label: 'Oso negro mexicano' },            // 31
  { code: 'PAM-YAG-001', label: 'Yaguarundí' },                    // 32
  { code: 'PAM-FLA-001', label: 'Flamenco americano' },            // 33
  { code: 'PAM-TCG-001', label: 'Tortuga caguama' },               // 34
  { code: 'PAM-PAV-001', label: 'Pavón cornudo' },                 // 35
  { code: 'PAM-BOR-001', label: 'Borrego cimarrón' },              // 36
  { code: 'PAM-TOT-001', label: 'Totoaba' },                       // 37
  { code: 'PAM-CON-001', label: 'Cóndor de California' },          // 38
  { code: 'PAM-BIS-001', label: 'Bisonte americano' },             // 39
  { code: 'PAM-MAM-001', label: 'Mono aullador de manto' },        // 40
  { code: 'PAM-GUV-001', label: 'Guacamaya verde' },               // 41
  { code: 'PAM-TLO-001', label: 'Tortuga lora' },                  // 42
  { code: 'PAM-SAR-001', label: 'Saraguato de manto' },            // 43
  { code: 'PAM-PEC-001', label: 'Pecarí de labios blancos' },      // 44
  { code: 'PAM-PUM-001', label: 'Puma' },                          // 45
  { code: 'PAM-TGR-001', label: 'Tigrillo' },                      // 46
  { code: 'PAM-LIN-001', label: 'Lince rojo' },                    // 47
  { code: 'PAM-CAC-001', label: 'Cacomixtle norteño' },            // 48
  { code: 'PAM-MARG-001', label: 'Martucha' },                     // 49
  { code: 'PAM-TAY-001', label: 'Tayra' },                         // 50
  { code: 'PAM-GRI-001', label: 'Grisón' },                        // 51
  { code: 'PAM-NUT-001', label: 'Nutria neotropical' },            // 52
  { code: 'PAM-ZOG-001', label: 'Zorra gris' },                    // 53
  { code: 'PAM-ZOR-001', label: 'Zorro del desierto' },            // 54
  { code: 'PAM-COY-001', label: 'Coyote' },                        // 55
  { code: 'PAM-ZORH-001', label: 'Zorrillo manchado' },            // 56
  { code: 'PAM-ARM-001', label: 'Armadillo de nueve bandas' },     // 57
  { code: 'PAM-OSOQ-001', label: 'Oso hormiguero brazo fuerte' },  // 58
  { code: 'PAM-PUER-001', label: 'Puercoespín tropical' },         // 59
  { code: 'PAM-TEP2-001', label: 'Tepezcuintle' },                 // 60
  { code: 'PAM-AGU2-001', label: 'Agutí centroamericano' },        // 61
  { code: 'PAM-VCB-001', label: 'Venado cola blanca' },            // 62
  { code: 'PAM-VEM-001', label: 'Venado bura' },                   // 63
  { code: 'PAM-TEM-001', label: 'Temazate rojo' },                 // 64
  { code: 'PAM-PEC2-001', label: 'Pecarí de collar' },             // 65
  { code: 'PAM-TLA2-001', label: 'Tlacuache cuatro ojos' },        // 66
  { code: 'PAM-MUR-001', label: 'Murciélago magueyero menor' },    // 67
  { code: 'PAM-MUR2-001', label: 'Murciélago pescador' },          // 68
  { code: 'PAM-LOBM-001', label: 'Lobo marino de California' },    // 69
  { code: 'PAM-BAL-001', label: 'Ballena gris' },                  // 70
  { code: 'PAM-BAJ-001', label: 'Ballena jorobada' },              // 71
  { code: 'PAM-BALA-001', label: 'Ballena azul' },                 // 72
  { code: 'PAM-TIB-001', label: 'Tiburón ballena' },               // 73
  { code: 'PAM-TIBB-001', label: 'Tiburón blanco' },               // 74
  { code: 'PAM-MAN2-001', label: 'Mantarraya gigante' },           // 75
  { code: 'PAM-CMO-001', label: 'Cocodrilo de pantano' },          // 76
  { code: 'PAM-MON2-001', label: 'Monstruo de Gila' },             // 77
  { code: 'PAM-IGU2-001', label: 'Iguana espinosa negra' },        // 78
  { code: 'PAM-CAS-001', label: 'Víbora de cascabel' },            // 79
  { code: 'PAM-COR-001', label: 'Serpiente coralillo' },           // 80
  { code: 'PAM-ACH-001', label: 'Achoque de Pátzcuaro' },          // 81
  { code: 'PAM-RAN-001', label: 'Rana arbórea de ojos rojos' },    // 82
  { code: 'PAM-TUC-001', label: 'Tucán pico iris' },               // 83
  { code: 'PAM-HOC-001', label: 'Hocofaisán' },                    // 84
  { code: 'PAM-GUA2-001', label: 'Guajolote ocelado' },            // 85
  { code: 'PAM-ZOR2-001', label: 'Zopilote rey' },                 // 86
  { code: 'PAM-MONA-001', label: 'Mariposa monarca' },             // 87

  // --- Nuevas especies (88 a 143) ---
  { code: 'PAM-TLAT-001', label: 'Tlacuachín' },                   // 88
  { code: 'PAM-TLAC-001', label: 'Tlacuache acuático' },           // 89
  { code: 'PAM-CACA-001', label: 'Cacomixtle tropical' },          // 90
  { code: 'PAM-TEJ-001', label: 'Tejón mexicano' },                // 91
  { code: 'PAM-COM-001', label: 'Comadreja de cola larga' },       // 92
  { code: 'PAM-ZORR-001', label: 'Zorrillo rayado' },              // 93
  { code: 'PAM-ZORH2-001', label: 'Zorrillo hocico de cerdo' },    // 94
  { code: 'PAM-OSOH-001', label: 'Oso hormiguero sedoso' },        // 95
  { code: 'PAM-ARMC-001', label: 'Armadillo de cola desnuda' },    // 96
  { code: 'PAM-CONJ-001', label: 'Conejo mexicano' },              // 97
  { code: 'PAM-LIE-001', label: 'Liebre antílope' },               // 98
  { code: 'PAM-LIE2-001', label: 'Liebre de Tehuantepec' },        // 99
  { code: 'PAM-TUC2-001', label: 'Tuza mexicana' },                // 100
  { code: 'PAM-ARD2-001', label: 'Ardilla voladora del sur' },     // 101
  { code: 'PAM-PER2-001', label: 'Perrito llanero de cola negra' }, // 102
  { code: 'PAM-MUR3-001', label: 'Murciélago vampiro común' },     // 103
  { code: 'PAM-MUR4-001', label: 'Murciélago orejón mexicano' },   // 104
  { code: 'PAM-DEL-001', label: 'Delfín nariz de botella' },       // 105
  { code: 'PAM-ORCA-001', label: 'Orca' },                         // 106
  { code: 'PAM-ELEM-001', label: 'Elefante marino del norte' },    // 107
  { code: 'PAM-FOC-001', label: 'Foca común del Pacífico' },       // 108
  { code: 'PAM-TIB3-001', label: 'Tiburón martillo' },             // 109
  { code: 'PAM-TIB4-001', label: 'Tiburón toro' },                 // 110
  { code: 'PAM-PEZ-001', label: 'Pez sierra' },                    // 111
  { code: 'PAM-PEZ2-001', label: 'Pez vela' },                     // 112
  { code: 'PAM-CAB-001', label: 'Caballito de mar del Pacífico' }, // 113
  { code: 'PAM-TVER-001', label: 'Tortuga verde del Pacífico' },   // 114
  { code: 'PAM-TCAS-001', label: 'Tortuga casquito' },             // 115
  { code: 'PAM-TBOL-001', label: 'Tortuga del bolsón' },           // 116
  { code: 'PAM-CAM-001', label: 'Camaleón cornudo' },              // 117
  { code: 'PAM-LAG-001', label: 'Lagarto enchaquirado' },          // 118
  { code: 'PAM-BAS-001', label: 'Basilisco verde' },               // 119
  { code: 'PAM-IGUM-001', label: 'Iguana marina de Galápagos' },   // 120
  { code: 'PAM-BOA-001', label: 'Boa constrictor mexicana' },      // 121
  { code: 'PAM-NAU-001', label: 'Nauyaca real' },                  // 122
  { code: 'PAM-SAL-001', label: 'Salamandra tigre' },              // 123
  { code: 'PAM-RAN2-001', label: 'Rana leopardo mexicana' },       // 124
  { code: 'PAM-SAP-001', label: 'Sapo del desierto sonorense' },   // 125
  { code: 'PAM-BUP-001', label: 'Búho cornudo' },                  // 126
  { code: 'PAM-LEC-001', label: 'Lechuza de campanario' },         // 127
  { code: 'PAM-HAL-001', label: 'Halcón peregrino' },              // 128
  { code: 'PAM-CAR-001', label: 'Caracara quebrantahuesos' },      // 129
  { code: 'PAM-ZOPN-001', label: 'Zopilote cabeza roja' },         // 130
  { code: 'PAM-COL2-001', label: 'Colibrí coqueta crestinegra' },  // 131
  { code: 'PAM-MOM-001', label: 'Momoto turquesa' },               // 132
  { code: 'PAM-CARP-001', label: 'Pájaro carpintero imperial' },   // 133
  { code: 'PAM-LORA-001', label: 'Loro cabeza amarilla' },         // 134
  { code: 'PAM-PERI-001', label: 'Perico frente naranja' },        // 135
  { code: 'PAM-CIGA-001', label: 'Cigüeña jabirú' },               // 136
  { code: 'PAM-ESP-001', label: 'Espátula rosada' },               // 137
  { code: 'PAM-FRAG-001', label: 'Fragata magnífica' },            // 138
  { code: 'PAM-ALBA-001', label: 'Albatros de Laysan' },           // 139
  { code: 'PAM-CORA-001', label: 'Correcaminos norteño' },         // 140
  { code: 'PAM-CAL-001', label: 'Calandria de fuego' },            // 141
  { code: 'PAM-MAR2-001', label: 'Mariposa morfo azul' },          // 142
  { code: 'PAM-ESCA-001', label: 'Escarabajo rinoceronte' },       // 143
];

export default function ScanPage() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mindarRef = useRef<any>(null);

  const [arStatus, setArStatus] = useState<'idle' | 'starting' | 'ready' | 'error'>('idle');
  const [arError, setArError] = useState<string | null>(null);
  const [detected, setDetected] = useState<{ code: string; label: string } | null>(null);

  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

 const startAR = async () => {
    if (!containerRef.current || arStatus === 'starting' || arStatus === 'ready') return;
    setArStatus('starting');
    setArError(null);

    try {
      const nativeImport = new Function('url', 'return import(url)') as (url: string) => Promise<any>;

      const [THREE, mindarModule, gltfModule] = await Promise.all([
        nativeImport('three'),
        nativeImport('mindar-image-three'),
        nativeImport('three/addons/loaders/GLTFLoader.js'),
      ]);

      const { MindARThree } = mindarModule;
      const { GLTFLoader } = gltfModule;
      const gltfLoader = new GLTFLoader();

      const mindarThree = new MindARThree({
        container: containerRef.current,
        imageTargetSrc: '/targets.mind',
        maxTrack: 1,
        uiLoading: 'no',
        uiScanning: 'no',
        uiError: 'no',
      });

      mindarRef.current = mindarThree;
      const { renderer, scene, camera } = mindarThree;

      // Iluminación para que los modelos 3D tengan volumen y brillo
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
      dirLight.position.set(1, 2, 2);
      scene.add(dirLight);

      // Guardamos los objetos animados para rotarlos y hacerlos emerger
      const animatedItems: {
        group: any;
        active: boolean;
        progress: number;
      }[] = [];

      CUBE_TARGETS.forEach((target, index) => {
        const anchor = mindarThree.addAnchor(index);

        // Base roja pegada a la cara del cubo
        const baseGeo = new THREE.PlaneGeometry(1, 1);
        const baseMat = new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
        });
        anchor.group.add(new THREE.Mesh(baseGeo, baseMat));

        const borderGeo = new THREE.EdgesGeometry(baseGeo);
        const borderMat = new THREE.LineBasicMaterial({ color: 0xff3b30 });
        anchor.group.add(new THREE.LineSegments(borderGeo, borderMat));

        // Grupo 3D que emerge hacia arriba/afuera del cubo
        const popGroup = new THREE.Group();
        popGroup.position.set(0, 0, 0);
        popGroup.scale.set(0.01, 0.01, 0.01);
        anchor.group.add(popGroup);

        // Placeholder 3D: Cubo holograma rojo giratorio
        const cubeGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
        const cubeMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          roughness: 0.25,
          metalness: 0.4,
          transparent: true,
          opacity: 0.85,
        });
        const holoCube = new THREE.Mesh(cubeGeo, cubeMat);
        const wireGeo = new THREE.EdgesGeometry(cubeGeo);
        const wireMat = new THREE.LineBasicMaterial({ color: 0xffffff });
        holoCube.add(new THREE.LineSegments(wireGeo, wireMat));
        popGroup.add(holoCube);

        // Opcional: si existe /public/models/<slug>.glb, reemplaza el cubo holograma
        const slug = (target as any).slug;
        if (slug) {
          gltfLoader.load(
            `/models/${slug}.glb`,
            (gltf: any) => {
              const model = gltf.scene;
              model.scale.set(0.4, 0.4, 0.4);
              popGroup.clear();
              popGroup.add(model);
            },
            undefined,
            () => {
              // Si no existe el .glb, se queda el cubo holograma sin romper nada
            }
          );
        }

        const itemState = { group: popGroup, active: false, progress: 0 };
        animatedItems.push(itemState);

        anchor.onTargetFound = () => {
          console.log('✅ DETECTADO:', index, target.label, target.code);
          itemState.active = true;
          setDetected(target);
          setCode(target.code);
        };

        anchor.onTargetLost = () => {
          console.log('❌ PERDIDO:', index, target.label);
          itemState.active = false;
          setDetected((prev) => (prev?.code === target.code ? null : prev));
        };
      });

      await mindarThree.start();
      setArStatus('ready');

      const clock = new THREE.Clock();

      renderer.setAnimationLoop(() => {
        const delta = clock.getDelta();

        animatedItems.forEach((item) => {
          // Animación de emergencia (pop-up suave desde el plano del cubo)
          if (item.active && item.progress < 1) {
            item.progress = Math.min(1, item.progress + delta * 3.5);
          } else if (!item.active && item.progress > 0) {
            item.progress = Math.max(0, item.progress - delta * 4);
          }

          // Ease-out cúbico
          const t = 1 - Math.pow(1 - item.progress, 3);
          const s = Math.max(0.01, t);
          item.group.scale.set(s, s, s);
          item.group.position.z = t * 0.45; // Emerge hacia la cámara
          item.group.rotation.y += delta * 1.4; // Giro continuo
          item.group.rotation.x = Math.sin(clock.elapsedTime * 2) * 0.15;
        });

        renderer.render(scene, camera);
      });
    } catch (err: any) {
      console.error('Error MindAR:', err);
      setArError(`Error real: ${err?.message || String(err)}`);
      setArStatus('error');
    }
  };
  const stopAR = () => {
    try {
      if (mindarRef.current) {
        mindarRef.current.stop();
        mindarRef.current.renderer?.setAnimationLoop(null);
        mindarRef.current = null;
      }
    } catch {
      // Ignorar si ya estaba detenido
    }
    setArStatus('idle');
    setDetected(null);
  };

  useEffect(() => {
    return () => stopAR();
  }, []);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setErrorMsg('Escanea un cubo o ingresa el código manualmente.');
      return;
    }

    setLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setErrorMsg('Debes iniciar sesión antes de activar tu cubo.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/claim-cube', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          code: cleanCode,
          nickname: nickname.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo activar el cubo.');
      }

      setSuccessMsg(`¡${data.species.common_name} activado! Abriendo ficha...`);
      stopAR();

      setTimeout(() => {
        router.push(`/animal/${data.species.slug}`);
      }, 900);
    } catch (err: any) {
      setErrorMsg(err.message || 'Ocurrió un error al validar el cubo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center px-4 py-6">
      <div className="w-full max-w-md space-y-5">
        <header className="text-center space-y-1">
          <Link
            href="/"
            className="inline-block text-xs font-semibold uppercase tracking-wider text-red-400 hover:text-red-300"
          >
            ← Inicio PAM
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Escaneo AR Real</h1>
          <p className="text-xs text-neutral-400">
            Apunta la cámara a la cara ilustrada de tu cubo de madera para reconocerlo en 3D.
          </p>
        </header>

        {/* Contenedor WebGL de MindAR */}

       {/* Contenedor WebGL de MindAR */}
        <section className="relative isolate aspect-[3/4] w-full overflow-hidden rounded-2xl border border-neutral-800 bg-black">
          <div
            ref={containerRef}
            className="h-full w-full [&>video]:!absolute [&>video]:!inset-0 [&>video]:!h-full [&>video]:!w-full [&>video]:!object-cover [&>video]:!z-0 [&>canvas]:!absolute [&>canvas]:!inset-0 [&>canvas]:!h-full [&>canvas]:!w-full [&>canvas]:!z-10"
          />

          {detected && (
            <div className="pointer-events-none absolute top-3 left-0 right-0 z-20 flex justify-center px-3">
              <div className="rounded-full bg-red-600/95 px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
                Cubo AR detectado: {detected.label}
              </div>
            </div>
          )}

          {/* Indicador de estado en vivo */}
          {arStatus === 'ready' && (
            <div className="pointer-events-none absolute top-3 left-0 right-0 z-20 flex justify-center px-3">
              {detected ? (
                <div className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
                  ✅ Detectado: {detected.label} ({detected.code})
                </div>
              ) : (
                <div className="rounded-full bg-neutral-900/85 border border-neutral-700 px-4 py-1.5 text-xs font-medium text-neutral-300">
                  Escaneando... apunta a la cara ilustrada del cubo
                </div>
              )}
            </div>
          )}

          {/* Mira central para encuadrar el cubo */}
          {arStatus === 'ready' && !detected && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <div className="h-44 w-44 rounded-2xl border-2 border-dashed border-white/50" />
            </div>
          )}

          <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center gap-2 px-3">
            {arStatus === 'ready' ? (
              <button
                type="button"
                onClick={stopAR}
                className="rounded-full bg-neutral-900/90 px-4 py-1.5 text-xs font-medium text-neutral-200 border border-neutral-700"
              >
                Detener AR
              </button>
            ) : (
              <button
                type="button"
                onClick={startAR}
                disabled={arStatus === 'starting'}
                className="rounded-full bg-red-600 hover:bg-red-500 disabled:opacity-60 px-5 py-2 text-xs font-semibold text-white"
              >
                {arStatus === 'starting' ? 'Iniciando motor AR...' : 'Iniciar cámara AR'}
              </button>
            )}
          </div>
        </section>

        {arError && (
          <p className="text-xs text-amber-400 text-center bg-amber-950/30 border border-amber-900/50 rounded-xl p-3">
            {arError}
          </p>
        )}

        {/* Formulario de confirmación / respaldo manual */}
        <form
          onSubmit={handleClaim}
          className="rounded-2xl bg-neutral-900 border border-neutral-800 p-4 space-y-4"
        >
          <div className="space-y-1">
            <label htmlFor="cube-code" className="block text-xs font-medium text-neutral-300">
              Código detectado / manual
            </label>
            <input
              id="cube-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ej: PAM-JAG-001"
              autoCapitalize="characters"
              className="w-full rounded-xl bg-neutral-950 border border-neutral-700 px-3 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="nickname" className="block text-xs font-medium text-neutral-300">
              Nombre para tu animal (opcional)
            </label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ej: Balam"
              maxLength={40}
              className="w-full rounded-xl bg-neutral-950 border border-neutral-700 px-3 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-400 bg-red-950/50 border border-red-900/60 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="text-xs text-neutral-100 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {loading ? 'Validando cubo...' : 'Activar mi animal'}
          </button>
        </form>
      </div>
    </main>
  );
}