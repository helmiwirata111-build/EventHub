"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Calendar,
  Layers,
  CheckSquare,
  Users,
  MessageSquare,
  Bell,
  User,
  Plus,
  Shield,
  ArrowRight,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ArrowLeft,
  X,
  Send,
  Pin,
  ClipboardList,
  Flame,
  Star,
  FileText,
  Clock,
  QrCode,
  Share2,
  Trash2,
  Activity,
  UserCheck,
  Zap,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types definition
interface EventData {
  id: string;
  title: string;
  category: "Seminar" | "Workshop" | "Seni & Musik" | "Lainnya";
  date: string;
  po: string;
  description: string;
  speakers: string[];
  quota: number;
  maxQuota: number;
  location: string;
  registeredUsers: { name: string; email: string; nim?: string; isGuest: boolean }[];
  status: "Active" | "Archived";
  rating?: number;
  reviewText?: string;
  proposal?: {
    title: string;
    description: string;
    fileName: string;
    status: "Draft" | "Pending" | "Approved" | "Revision";
    notes?: string;
  };
  rundowns: { time: string; activity: string; speaker?: string }[];
  divisionProgress: { name: string; progress: number; status: "On Track" | "Delayed" | "Critical" }[];
}

interface TaskData {
  id: string;
  eventId: string;
  name: string;
  division: string;
  priority: "High" | "Med" | "Low";
  deadline: string; // YYYY-MM-DD
  assignee: string;
  description: string;
  status: "To Do" | "On Progress" | "Done";
}

interface ChatMessage {
  id: string;
  eventId: string;
  channel: string; // e.g. "umum", "humas", "acara"
  sender: string;
  senderRole: string;
  content: string;
  timestamp: string;
  isPinned?: boolean;
}

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  category: "Persetujuan" | "Umum";
  read: boolean;
}

// Initial mockup data
const INITIAL_EVENTS: EventData[] = [
  {
    id: "event-1",
    title: "Seminar Nasional: Industri Kreatif 5.0",
    category: "Seminar",
    date: "2026-05-30",
    po: "Helmi Wirata",
    description: "Sinergi teknologi kecerdasan buatan (AI) dan daya kreatif mahasiswa dalam menghadapi lompatan industri masa depan. Menghadirkan praktisi handal industri.",
    speakers: ["Gita Wirjawan", "Reza Pratama"],
    quota: 12,
    maxQuota: 500,
    location: "Aula Serbaguna Kampus Utama",
    registeredUsers: [
      { name: "Dewi Lestari", email: "dewi.l@gmail.com", isGuest: false, nim: "NIM-2026-0922" }
    ],
    status: "Active",
    proposal: {
      title: "Proposal Dana & Logistik SemNas 5.0",
      description: "Pengajuan dana operasional acara sebesar Rp 15.000.000 untuk konsumsi, sertifikat, dan akomodasi pembicara utama.",
      fileName: "proposal_seminar_kreatif_v50.pdf",
      status: "Pending"
    },
    rundowns: [
      { time: "08:00 - 09:00", activity: "Registrasi Ulang Peserta" },
      { time: "09:00 - 09:15", activity: "Sambutan Rektor & Pembukaan", speaker: "Prof. Dr. Ir. Wahyudi" },
      { time: "09:15 - 10:30", activity: "Sesi I: AI & Peluang Industri Kreatif", speaker: "Gita Wirjawan" },
      { time: "10:30 - 12:00", activity: "Sesi II: Mengembangkan Portofolio Keren", speaker: "Reza Pratama" },
      { time: "12:00 - selesai", activity: "Tanya Jawab & Penyerahan Plakat" }
    ],
    divisionProgress: [
      { name: "Humas", progress: 80, status: "On Track" },
      { name: "Acara", progress: 50, status: "Delayed" },
      { name: "Konsumsi", progress: 100, status: "On Track" },
      { name: "Perlengkapan", progress: 30, status: "Critical" }
    ]
  },
  {
    id: "event-2",
    title: "Workshop UI/UX Mobile Design",
    category: "Workshop",
    date: "2026-06-05",
    po: "Siti Rahma",
    description: "Belajar mendesain antarmuka mobile yang ramah pengguna dari dasar hingga pembuatan prototipe interaktif menggunakan Figma.",
    speakers: ["Ananda Putri", "Taufik Hidayat"],
    quota: 0, // FULL QUOTA FOR WAITING LIST TESTING
    maxQuota: 50,
    location: "Lab Komputer Terpadu, Gedung C",
    registeredUsers: [],
    status: "Active",
    rundowns: [
      { time: "13:00 - 13:30", activity: "Persiapan Software & Pembagian Figma Team" },
      { time: "13:30 - 15:00", activity: "Dasar Heuristic Evaluation & Interface Sizing", speaker: "Ananda Putri" },
      { time: "15:00 - 17:00", activity: "Praktik Desain & Feedback Instan", speaker: "Taufik Hidayat" }
    ],
    divisionProgress: [
      { name: "Acara", progress: 90, status: "On Track" },
      { name: "Logistik", progress: 80, status: "On Track" }
    ]
  },
  {
    id: "event-3",
    title: "Festival Musik Kampus (Kampus Fest 2026)",
    category: "Seni & Musik",
    date: "2026-06-12",
    po: "Budi Santoso",
    description: "Ajang kreativitas bermusik mahasiswa dan malam apresiasi seni kampus. Dimeriahkan oleh band-band lokal terbaik mahasiswa.",
    speakers: ["Guest Star: Coldiac", "Larasati Band"],
    quota: 250,
    maxQuota: 1000,
    location: "Lapangan Utama Kampus",
    registeredUsers: [],
    status: "Active",
    rundowns: [
      { time: "16:00 - 18:00", activity: "Opening Acts Band Mahasiswa" },
      { time: "19:00 - 20:30", activity: "Sesi Akustik Senja & Tenant UMKM" },
      { time: "20:30 - 22:00", activity: "Main Performance: Coldiac" }
    ],
    divisionProgress: [
      { name: "Sponsorship", progress: 40, status: "Delayed" },
      { name: "Perlengkapan", progress: 60, status: "On Track" }
    ]
  }
];

const INITIAL_TASKS: TaskData[] = [
  {
    id: "task-1",
    eventId: "event-1",
    name: "Menghubungi pembicara utama (Gita Wirjawan)",
    division: "Humas",
    priority: "High",
    deadline: "2026-05-28",
    assignee: "Ahmad",
    description: "Kirim undangan resmi, koordinasi akomodasi penerbangan, dan minta file materi presentasi selambatnya H-2.",
    status: "Done"
  },
  {
    id: "task-2",
    eventId: "event-1",
    name: "Menyusun draft rundown acara akhir",
    division: "Acara",
    priority: "Med",
    deadline: "2026-05-29",
    assignee: "Siti",
    description: "Satukan waktu presentasi dengan kuis interaktif sponsor di sela-sela acara.",
    status: "On Progress"
  },
  {
    id: "task-3",
    eventId: "event-1",
    name: "Booking Gedung Aula Serbaguna",
    division: "Perlengkapan",
    priority: "High",
    deadline: "2026-05-25", // Past deadline
    assignee: "Budi",
    description: "Ambil kunci ruangan, urus perizinan keramaian ke Satpam Universitas, dan cek sound system.",
    status: "Done"
  },
  {
    id: "task-4",
    eventId: "event-1",
    name: "Mencetak e-sertifikat peserta",
    division: "Acara",
    priority: "Low",
    deadline: "2026-06-01",
    assignee: "Lina",
    description: "Siapkan desain sertifikat dengan tanda tangan Rektor berformat PDF.",
    status: "To Do"
  }
];

const INITIAL_CHATS: ChatMessage[] = [
  {
    id: "chat-1",
    eventId: "event-1",
    channel: "umum",
    sender: "Helmi Wirata",
    senderRole: "PO",
    content: "Halo tim! Semangat H-4 menjelang Seminar Nasional. Tolong Humas pastikan proposal ke Staf sudah rampung.",
    timestamp: "10:00",
    isPinned: true
  },
  {
    id: "chat-2",
    eventId: "event-1",
    channel: "umum",
    sender: "Ahmad",
    senderRole: "Panitia",
    content: "Pak Gita Wirjawan sudah konfirmasi hadir jam 09:00 langsung di VIP Lounge. Aman teman-teman!",
    timestamp: "10:15"
  },
  {
    id: "chat-3",
    eventId: "event-1",
    channel: "umum",
    sender: "Budi",
    senderRole: "Panitia",
    content: "Sound system di Aula utama agak terhambat karena kabel mixer bocor. Perlu beli cadangan atau pinjam UKM musik?",
    timestamp: "10:20"
  }
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Proposal Seminar Kreatif",
    body: "PO Helmi Wirata mengajukan proposal 'Proposal Dana SemNas 5.0' baru. Perlu verifikasi.",
    time: "Baru saja",
    category: "Persetujuan",
    read: false
  },
  {
    id: "notif-2",
    title: "Tugas Baru Ditugaskan",
    body: "Tugas 'Booking Gedung Aula Serbaguna' telah dipindahkan ke DONE oleh Budi.",
    time: "2 jam yang lalu",
    category: "Umum",
    read: false
  },
  {
    id: "notif-3",
    title: "Pengumuman Baru Dipin",
    body: "PO Helmi Wirata menyematkan pengumuman koordinasi H-4 di grup #umum.",
    time: "Kemarin",
    category: "Umum",
    read: true
  }
];

export default function EventHubKampus() {
  // Current session configurations
  const [activeRole, setActiveRole] = useState<"guest" | "mahasiswa" | "panitia" | "po" | "staf">("po");
  const [activeEventId, setActiveEventId] = useState<string>("event-1");

  // System states
  const [events, setEvents] = useState<EventData[]>(INITIAL_EVENTS);
  const [tasks, setTasks] = useState<TaskData[]>(INITIAL_TASKS);
  const [chats, setChats] = useState<ChatMessage[]>(INITIAL_CHATS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // App Screen states
  const [currentTab, setCurrentTab] = useState<"discover" | "tasks" | "chat" | "notifications" | "profile">("discover");
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(INITIAL_EVENTS[0]);
  const [activeChatChannel, setActiveChatChannel] = useState<string>("umum");

  // Flow simulation trackers
  const [flowHistory, setFlowHistory] = useState<string[]>([
    "Sistem diinisialisasi. Login aktif: Project Officer (PO) Helmi Wirata."
  ]);

  // Modal Open states
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isTaskCreatorOpen, setIsTaskCreatorOpen] = useState(false);
  const [isProposalCreatorOpen, setIsProposalCreatorOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  
  // Registration Form States
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regInstitution, setRegInstitution] = useState("");

  // Ticket detail view
  const [registeredTicket, setRegisteredTicket] = useState<{
    eventName: string;
    ticketId: string;
    userName: string;
    isGuest: boolean;
    qrCode: string;
    waitingList?: boolean;
  } | null>(null);

  // Task Creator Form States
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskDivision, setNewTaskDivision] = useState("Acara");
  const [newTaskPriority, setNewTaskPriority] = useState<"High" | "Med" | "Low">("Med");
  const [newTaskDeadline, setNewTaskDeadline] = useState("2026-05-30");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [taskErrorMessage, setTaskErrorMessage] = useState("");

  // Submit Proposal Form States
  const [newPropTitle, setNewPropTitle] = useState("");
  const [newPropDesc, setNewPropDesc] = useState("");
  const [uploadedPropFile, setUploadedPropFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Archive Form States
  const [archiveRating, setArchiveRating] = useState(5);
  const [archiveLessons, setArchiveLessons] = useState("");
  const [archiveImageStr, setArchiveImageStr] = useState<string | null>(null);

  // Chat message input
  const [chatInputMessage, setChatInputMessage] = useState("");

  // AI Assistant Panel
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [aiChatHistory, setAiChatHistory] = useState<{ role: "user" | "model"; content: string }[]>([
    {
      role: "model",
      content: "Halo! Saya **Asisten AI Koordinasi EventHub**. Saya tahu kamu bertindak sebagai **PO (Project Officer)** saat ini. Ada yang bisa saya bantu dengan koordinasi tugas, pengajuan proposal ke Staf Kemahasiswaan, atau rekap progress divisi?"
    }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiThinking, setAiThinking] = useState(false);

  const flowLogsRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const aiChatEndRef = useRef<HTMLDivElement>(null);

  // Event handlers & helpers
  const appendLog = (message: string) => {
    setFlowHistory((prev) => [...prev, `[${new Date().toLocaleTimeString("id-ID")}] ${message}`]);
  };

  useEffect(() => {
    if (flowLogsRef.current) {
      flowLogsRef.current.scrollTop = flowLogsRef.current.scrollHeight;
    }
  }, [flowHistory]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollTop = chatEndRef.current.scrollHeight;
    }
  }, [chats, activeChatChannel]);

  useEffect(() => {
    if (aiChatEndRef.current) {
      aiChatEndRef.current.scrollTop = aiChatEndRef.current.scrollHeight;
    }
  }, [aiChatHistory, isAIAssistantOpen]);

  // Handle active role changes & warnings
  const handleRoleChange = (role: "guest" | "mahasiswa" | "panitia" | "po" | "staf") => {
    setActiveRole(role);
    appendLog(`Peran diubah kian menjadi: **${role.toUpperCase()}**.`);
    
    // Greet user in AI bot based on role
    const welcomeMessages: Record<string, string> = {
      guest: "Hai Guest! Selamat datang di EventHub Kampus. Kamu bisa menjelajahi event-event menarik di kampus kami dan melakukan pendaftaran secara mandiri.",
      mahasiswa: "Halo! Kamu masuk sebagai Mahasiswa. Kamu bisa mendaftar event secara instan menggunakan data Akademik, mengunduh sertifikat, dan mengelola E-Ticket Kamu.",
      panitia: "Selamat bekerja Panitia! Kamu memiliki akses penuh ke Manajemen Tugas (Jobdesk Kanban), Rundown acara, dan forum Chat Koordinasi Divisi.",
      po: "Selamat datang kembali, Project Officer (PO)! Kamu memimpin koordinasi event ini. Kamu dapat mengajukan proposal dana ke Staf Kemahasiswaan dan melakukan pengarsipan akhir event jika tugas telah selesai.",
      staf: "Selamat datang Bapak/Ibu Staf Kemahasiswaan. Anda dapat memantau produktivitas panitia kampus, memverifikasi ajuan proposal, dan menandatangani validasi laporan pertanggungjawaban."
    };

    setAiChatHistory([
      {
        role: "model",
        content: welcomeMessages[role]
      }
    ]);
  };

  // Flow A: Event Registration
  const openRegistration = (event: EventData) => {
    if (event.status === "Archived") {
      alert("Event ini sudah diarsipkan dan dikunci. Pendaftaran ditutup.");
      appendLog("Pendaftaran dibatalkan: Event telah diarsipkan.");
      return;
    }
    
    if (activeRole === "mahasiswa") {
      // Auto-fill
      setRegName("Reza Pratama");
      setRegEmail("reza.pratama@kampus.ac.id");
      setRegPhone("0812-3456-7890");
      setRegInstitution("Universitas Pancasila - Teknik Informatika");
    } else {
      setRegName("");
      setRegEmail("");
      setRegPhone("");
      setRegInstitution("");
    }
    setIsRegisterOpen(true);
    appendLog(`Membuka form pendaftaran untuk event: "${event.title}"`);
  };

  const submitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) {
      alert("Harap isi Nama dan Email!");
      return;
    }

    if (!selectedEvent) return;

    const isFull = selectedEvent.quota === 0;

    // Register user update
    const updatedEvents = events.map((ev) => {
      if (ev.id === selectedEvent.id) {
        return {
          ...ev,
          quota: !isFull ? ev.quota - 1 : ev.quota,
          registeredUsers: [
            ...ev.registeredUsers,
            { name: regName, email: regEmail, nim: activeRole === "mahasiswa" ? "NIM-2026-0819" : undefined, isGuest: activeRole === "guest" }
          ]
        };
      }
      return ev;
    });

    setEvents(updatedEvents);
    setSelectedEvent(updatedEvents.find((ev) => ev.id === selectedEvent.id) || null);

    // Generate ticket
    const randTicketId = "TKT-" + Math.floor(100000 + Math.random() * 900000);
    setRegisteredTicket({
      eventName: selectedEvent.title,
      ticketId: randTicketId,
      userName: regName,
      isGuest: activeRole === "guest",
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${randTicketId}`,
      waitingList: isFull
    });

    setIsRegisterOpen(false);
    setIsSuccessModalOpen(true);

    if (isFull) {
      appendLog(`✓ MENDAFTAR WAITING LIST: "${regName}" didaftarkan ke Daftar Tunggu event "${selectedEvent.title}" #4.`);
    } else {
      appendLog(`✓ PENDAFTARAN EVENT SUKSES: "${regName}" berhasil mendaftar ${activeRole === "guest" ? "sebagai TAMU" : "via AUTO-FILL MAHASISWA"} untuk "${selectedEvent.title}". E-Ticket digenerate.`);
    }
  };

  // Flow B: Task Creator & Past deadline warnings
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName || !newTaskAssignee) {
      setTaskErrorMessage("Harap lengkapi Nama Tugas dan Assignee!");
      return;
    }

    // Validation check: Past deadline
    const today = new Date("2026-05-26");
    const chosenDate = new Date(newTaskDeadline);
    
    if (chosenDate < today) {
      setTaskErrorMessage("⚠️ Perhatian: deadline yang kamu masukkan sudah lewat. Pastikan tanggalnya benar sebelum menyimpan.");
      appendLog("⚠️ PENOLAKAN TUGAS: Tanggal batas waktu (deadline) sudah terlampaui.");
      return;
    }

    const newTask: TaskData = {
      id: "task-" + (tasks.length + 1),
      eventId: activeEventId,
      name: newTaskName,
      division: newTaskDivision,
      priority: newTaskPriority,
      deadline: newTaskDeadline,
      assignee: newTaskAssignee,
      description: newTaskDesc,
      status: "To Do"
    };

    setTasks((prev) => [newTask, ...prev]);

    // Push notification to assignee
    const newNotif: NotificationItem = {
      id: "notif-" + (notifications.length + 1),
      title: "Tugas Baru Ditugaskan",
      body: `Kamu ditugaskan untuk melakukan: "${newTaskName}" oleh PO.`,
      time: "Baru saja",
      category: "Umum",
      read: false
    };
    setNotifications((prev) => [newNotif, ...prev]);

    setIsTaskCreatorOpen(false);
    setNewTaskName("");
    setNewTaskDesc("");
    setNewTaskAssignee("");
    setTaskErrorMessage("");

    appendLog(`✓ PENUGASAN BERHASIL: Tugas baru "${newTaskName}" ditugaskan ke "${newTaskAssignee}" (Divisi ${newTaskDivision}).`);
  };

  // Update Kanban Task Status
  const moveTask = (taskId: string, newStatus: "To Do" | "On Progress" | "Done") => {
    if (selectedEvent?.status === "Archived") {
      alert("Event telah diarsipkan. Semua manipulasi data tugas dikunci!");
      return;
    }

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          appendLog(`Tugas "${t.name}" dipindahkan statusnya ke: **${newStatus.toUpperCase()}**.`);
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
  };

  // Flow C: PO Submit to Campus Staff
  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropTitle || !newPropDesc) {
      alert("Mohon lengkapi judul proposal dan keterangan singkat!");
      return;
    }

    setIsUploading(true);
    
    // Simulate short network delay for fine fidelity
    setTimeout(() => {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id === activeEventId) {
            return {
              ...ev,
              proposal: {
                title: newPropTitle,
                description: newPropDesc,
                fileName: uploadedPropFile ? uploadedPropFile.name : "lampiran_proposal_dana_kegiatan.pdf",
                status: "Pending"
              }
            };
          }
          return ev;
        })
      );

      // Trigger notification for Staff
      const staffNotif: NotificationItem = {
        id: "notif-prop-" + Date.now(),
        title: "Persetujuan Proposal Masuk",
        body: `Proposal '${newPropTitle}' telah diajukan oleh PO Helmi Wirata. Mohon tinjau.`,
        time: "Baru saja",
        category: "Persetujuan",
        read: false
      };
      setNotifications((prev) => [staffNotif, ...prev]);

      setIsUploading(false);
      setIsProposalCreatorOpen(false);
      
      // Update local state event
      const updatedSel = events.find((ev) => ev.id === activeEventId);
      if (updatedSel) {
        setSelectedEvent({
          ...updatedSel,
          proposal: {
            title: newPropTitle,
            description: newPropDesc,
            fileName: uploadedPropFile ? uploadedPropFile.name : "lampiran_proposal_dana_kegiatan.pdf",
            status: "Pending"
          }
        });
      }

      appendLog(`✓ PENGAJUAN PROPOSAL SUKSES: Proposal "${newPropTitle}" diajukan ke Staf Kemahasiswaan.`);
    }, 800);
  };

  // Handle staff action (Approve / Request revision)
  const handleProposalAction = (eventId: string, newStatus: "Approved" | "Revision", notes?: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id === eventId && ev.proposal) {
          return {
            ...ev,
            proposal: {
              ...ev.proposal,
              status: newStatus,
              notes: notes || (newStatus === "Approved" ? "Proposal sesuai dengan regulasi kesiswaan." : "Harap lampirkan rincian anggaran konsumsi lebih transparan.")
            }
          };
        }
        return ev;
      })
    );

    // Notify PO
    const poNotif: NotificationItem = {
      id: "notif-po-action-" + Date.now(),
      title: newStatus === "Approved" ? "✓ Proposal Disetujui!" : "⚠️ Proposal Memerlukan Revisi",
      body: newStatus === "Approved" ? "Yay! Staf Kemahasiswaan menyetujui anggaran kegiatan kamu." : `Minta Revisi: "${notes || 'Urus ulang struktur anggaran.'}"`,
      time: "Baru saja",
      category: "Umum",
      read: false
    };
    setNotifications((prev) => [poNotif, ...prev]);

    appendLog(`✓ KEPUTUSAN STAF: Proposal event telah ${newStatus === "Approved" ? "DISETUJUI (APPROVED) ✓" : "DIMINTA REVISI (REVISION) ⚠️"}. PO dinotifikasi.`);
    
    // Update active visual state
    setTimeout(() => {
      const liveEv = events.find((e) => e.id === eventId);
      if (liveEv && liveEv.proposal) {
        setSelectedEvent({
          ...liveEv,
          proposal: {
            ...liveEv.proposal,
            status: newStatus,
            notes: notes || (newStatus === "Approved" ? "Proposal sesuai dengan regulasi kesiswaan." : "Harap lampirkan rincian anggaran konsumsi lebih transparan.")
          }
        });
      }
    }, 100);
  };

  // Flow D: PO Archive Event
  const handleArchiveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!archiveLessons) {
      alert("Harap berikan umpan balik / lessons learned!");
      return;
    }

    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id === activeEventId) {
          return {
            ...ev,
            status: "Archived",
            rating: archiveRating,
            reviewText: archiveLessons
          };
        }
        return ev;
      })
    );

    setIsArchiveModalOpen(false);
    appendLog(`🔐 ARSIP EVENT AKTIF: Event "${selectedEvent?.title}" telah resmi diarsip. Semua manipulasi data tugas & detail dikunci permanen.`);

    // Quick force state update
    setTimeout(() => {
      if (selectedEvent) {
        setSelectedEvent({
          ...selectedEvent,
          status: "Archived",
          rating: archiveRating,
          reviewText: archiveLessons
        });
      }
    }, 100);
  };

  // Flow B.6: Send coordinate chats & turn message to Task
  const handleSendChatMessage = () => {
    if (!chatInputMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: "chat-" + Date.now(),
      eventId: activeEventId,
      channel: activeChatChannel,
      sender: activeRole === "po" ? "Helmi Wirata" : activeRole === "panitia" ? "Siti Rahma" : "Ibu Staf Tri",
      senderRole: activeRole.toUpperCase(),
      content: chatInputMessage,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    };

    setChats((prev) => [...prev, newMsg]);
    setChatInputMessage("");
    appendLog(`Mengirim pesan koordinasi di #${activeChatChannel}: "${newMsg.content}"`);
  };

  const convertChatToTask = (msg: ChatMessage) => {
    if (selectedEvent?.status === "Archived") {
      alert("Kunci Arsip Aktif: Tidak dapat membuat tugas dari chat.");
      return;
    }
    setNewTaskName(msg.content);
    setNewTaskDesc(`Dibuat otomatis dari pesan kordinasi #${msg.channel} oleh ${msg.sender}.`);
    setNewTaskAssignee(msg.senderRole === "PANITIA" ? msg.sender : "");
    setIsTaskCreatorOpen(true);
    appendLog(`Flow B.6 Dipicu: Mengonversi pesan chat "${msg.content}" menjadi draft tugas baru.`);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    appendLog("Menandai semua notifikasi telah dibaca.");
  };

  // AI Assistant Query Handler via server proxy
  const handleAskAIAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMessage = aiInput;
    setAiInput("");
    setAiChatHistory((prev) => [...prev, { role: "user", content: userMessage }]);
    setAiThinking(true);

    const activeStateDump = {
      activeRole,
      currentEvent: {
        title: selectedEvent?.title,
        status: selectedEvent?.status,
        quota: selectedEvent?.quota,
        maxQuota: selectedEvent?.maxQuota,
        proposal: selectedEvent?.proposal
      },
      kanbanTasks: tasks.filter((t) => t.eventId === activeEventId),
      unreadNotificationsCount: notifications.filter((n) => !n.read).length
    };

    try {
      const response = await fetch("/app/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...aiChatHistory, { role: "user", content: userMessage }].slice(-6), // Send sliding window
          userRole: activeRole,
          currentAppState: activeStateDump
        })
      });

      const data = await response.json();
      if (data.error) {
        setAiChatHistory((prev) => [
          ...prev,
          { role: "model", content: `⚠️ **Gagal terhubung dengan asisten**: ${data.error}` }
        ]);
      } else {
        setAiChatHistory((prev) => [...prev, { role: "model", content: data.text }]);
      }
    } catch (err) {
      setAiChatHistory((prev) => [
        ...prev,
        { role: "model", content: "⚠️ Terjadi kesalahan koneksi saat memproses jawaban asisten AI Kamu." }
      ]);
    } finally {
      setAiThinking(false);
    }
  };

  return (
    <div id="main-frame" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans selection:bg-orange-500 selection:text-white">
      
      {/* LEFT SIDE PANEL: ADMIN SYSTEM CHOPPER / COMPOSER */}
      <aside id="admin-lounge" className="w-full md:w-[420px] bg-slate-100/60 border-r border-slate-200 flex flex-col shrink-0 p-6 overflow-y-auto">
        
        {/* APP BRAND TITLES */}
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-tr from-orange-500 to-orange-600 p-2.5 rounded-2xl shadow-md ring-4 ring-orange-500/10">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-[10px] tracking-widest text-slate-400 font-mono font-bold uppercase">Workspace Panel</span>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">EventHub <span className="text-orange-500">Kampus</span></h1>
          </div>
        </div>

        {/* ROLE COORDINATOR SELECTOR */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm mb-5">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-orange-500" />
            <h2 id="role-select-title" className="text-xs font-semibold uppercase tracking-wider text-slate-800">Hubungkan Login Simulasi</h2>
          </div>
          <p className="text-[11px] text-slate-500 mb-4">Pilih peran pengguna di bawah untuk menguji pembatasan hak akses modul serta fungsionalitas alur.</p>
          
          <div className="grid grid-cols-1 gap-2">
            {/* STAF */}
            <button
              onClick={() => handleRoleChange("staf")}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition border cursor-pointer",
                activeRole === "staf" 
                  ? "bg-emerald-50/80 border-emerald-300 text-emerald-700 font-bold shadow-sm" 
                  : "bg-slate-50/60 border-slate-200/60 text-slate-600 hover:bg-slate-55"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Staf Kemahasiswaan
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[9px] bg-white border border-slate-200/80 text-slate-550">Full Approval</span>
            </button>

            {/* PO */}
            <button
              onClick={() => handleRoleChange("po")}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition border cursor-pointer",
                activeRole === "po" 
                  ? "bg-orange-50/80 border-orange-300 text-orange-600 font-bold shadow-sm" 
                  : "bg-slate-50/60 border-slate-200/60 text-slate-600 hover:bg-slate-55"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                Project Officer (PO)
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[9px] bg-white border border-slate-200/80 text-slate-550">Creator</span>
            </button>

            {/* PANITIA */}
            <button
              onClick={() => handleRoleChange("panitia")}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition border cursor-pointer",
                activeRole === "panitia" 
                  ? "bg-violet-50/80 border-violet-300 text-violet-700 font-bold shadow-sm" 
                  : "bg-slate-50/60 border-slate-200/60 text-slate-600 hover:bg-slate-55"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                Panitia Kegiatan
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[9px] bg-white border border-slate-200/80 text-slate-550">Editor</span>
            </button>

            {/* MAHASISWA */}
            <button
              onClick={() => handleRoleChange("mahasiswa")}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition border cursor-pointer",
                activeRole === "mahasiswa" 
                  ? "bg-cyan-50/80 border-cyan-300 text-cyan-700 font-bold shadow-sm" 
                  : "bg-slate-50/60 border-slate-200/60 text-slate-600 hover:bg-slate-55"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-450" />
                Mahasiswa (Terlogin)
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[9px] bg-white border border-slate-200/80 text-slate-550">User</span>
            </button>

            {/* GUEST */}
            <button
              onClick={() => handleRoleChange("guest")}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition border cursor-pointer",
                activeRole === "guest" 
                  ? "bg-amber-50/80 border-amber-300 text-amber-700 font-bold shadow-sm" 
                  : "bg-slate-50/60 border-slate-200/60 text-slate-600 hover:bg-slate-55"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Guest / Tamu
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[9px] bg-white border border-slate-200/80 text-slate-550">Manual</span>
            </button>
          </div>
        </div>

        {/* COMPREHENSIVE FLOW ALIGNMENT CHECKLIST */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm mb-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-orange-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-800">Alur Pengujian Utama</h2>
          </div>

          {/* CHECKLIST LIST */}
          <div className="text-[11px] space-y-2.5 text-slate-500">
            <div className="flex gap-2">
              <Zap className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <div>
                <span className="text-slate-800 font-bold block">Flow A: Pendaftaran Mahasiswa vs Tamu</span>
                Log dalam peran **Mahasiswa**, daftar event seminar, isian otomatis diisi. Ubah jadi **Guest** untuk mengisi manual.
              </div>
            </div>
            <div className="flex gap-2">
              <CheckSquare className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <div>
                <span className="text-slate-800 font-bold block">Flow B: Tambah Tugas (Kanban)</span>
                Sebagai **Panitia/PO**. Tekan tombol **+** di pojok kanan bawah tab Tugas. Coba pilih tanggal kemarin untuk melihat pengujian asinkronus warning kegagalan lewat deadline!
              </div>
            </div>
            <div className="flex gap-2">
              <FileText className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <div>
                <span className="text-slate-800 font-bold block">Flow C & E: Ajukan Proposal & Approval</span>
                Masuk sebagai **PO** di Detail Event Seminar, klik &quot;Ajukan Persetujuan&quot;. Kemudian ubah peran jadi **Staf Kemahasiswaan** untuk menyetujui langsung lewat tab Persetujuan Notifikasi!
              </div>
            </div>
            <div className="flex gap-2">
              <Lock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <div>
                <span className="text-slate-800 font-bold block">Flow D: Arsip Event & Kunci Permanen</span>
                Sebagai **PO**, klik tab &quot;Arsip &amp; Evaluasi&quot;. Isi lessons learned, beri rating, simpan. Semua data akan terkunci permanen!
              </div>
            </div>
          </div>
        </div>

        {/* WORKSPACE LOG EVENT TERMINAL */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex-1 min-h-[160px] flex flex-col justify-between">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Activity className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-bold text-slate-800">Logs Koordinasi Simulasi</span>
          </div>

          <div 
            ref={flowLogsRef}
            className="flex-1 mt-3 space-y-2 overflow-y-auto max-h-[220px] font-mono text-[10px] text-slate-650 pr-1"
          >
            {flowHistory.map((log, index) => (
              <div 
                key={index} 
                className="leading-relaxed border-l-2 border-orange-500/35 pl-2 text-slate-600 py-0.5"
                dangerouslySetInnerHTML={{ __html: log }}
              />
            ))}
          </div>

          <p className="text-[10px] text-slate-400 italic mt-2">Logs ini mencatat setiap keputusan atau validasi fungsional runtime.</p>
        </div>

      </aside>

      {/* CORE FRAME: SMARTPHONE VIEWPORT WRAPPER */}
      <main id="applet-space" className="flex-1 bg-slate-50 flex justify-center items-center py-6 px-4 md:py-10">
        
        {/* PHYSICAL PHONE WIDTH MOCKUP */}
        <div id="phone-container" className="w-full max-w-[412px] h-[780px] bg-slate-100 rounded-[44px] border-8 border-slate-200/80 shadow-2xl relative overflow-hidden flex flex-col">
          
          {/* PHONE AUDIO RECEIVER NOTCH */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-100 border-x border-b border-slate-200/80 rounded-b-2xl z-50 flex items-center justify-center">
            <span className="w-12 h-1 bg-slate-200 rounded" />
          </div>

          {/* APP HEADER */}
          <header className="bg-white border-b border-slate-100 px-5 pt-8 pb-3 flex items-center justify-between shrink-0">
            <div>
              <div className="flex items-center gap-1.5 font-sans">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
                <span className="text-[10px] tracking-wide text-slate-800 font-bold uppercase">
                  EventHub <span className="text-orange-500">Kampus</span>
                </span>
              </div>
              <h2 className="text-sm font-extrabold tracking-tight text-slate-900 mt-1">
                {currentTab === "discover" && "Temukan Event"}
                {currentTab === "tasks" && "Jobdesk Kanban"}
                {currentTab === "chat" && "Koordinasi Chat"}
                {currentTab === "notifications" && "Pusat Notifikasi"}
                {currentTab === "profile" && "Akun Saya"}
              </h2>
            </div>

            {/* HEADER CONTROLS */}
            <div className="flex items-center gap-2">
              {currentTab === "notifications" && (
                <button 
                  onClick={handleMarkAllRead}
                  className="bg-slate-100 hover:bg-slate-200 p-1.5 rounded-xl text-slate-600 transition cursor-pointer"
                  title="Tandai semua dibaca"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
              {currentTab === "profile" && (
                <div className="px-2.5 py-1 rounded-full bg-orange-100 font-mono text-[9px] text-orange-600 uppercase font-black">
                  {activeRole}
                </div>
              )}
              <div className="w-8 h-8 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-orange-550" />
              </div>
            </div>
          </header>

          {/* MAIN APP SCREENS CONTAINER */}
          <div id="screen-body" className="flex-1 overflow-y-auto bg-slate-50 p-4 pb-20 relative">

            {/* TAB 1: DISCOVER SCREEN (JELAJAHI EVENT KAMPUS) */}
            {currentTab === "discover" && !selectedEvent && (
              <div className="space-y-4">
                
                {/* HERO BANNER GRAPHIC */}
                <div className="relative h-28 bg-gradient-to-tr from-orange-500 to-orange-600 rounded-3xl overflow-hidden p-4 flex flex-col justify-end text-white shadow-sm">
                  <div className="absolute top-3 right-3 bg-white/20 py-1 px-2.5 rounded-full font-mono text-[9px] font-black tracking-wider uppercase">
                    KAMPUS AKTIF
                  </div>
                  <h3 className="text-sm font-bold text-white tracking-tight">Kembangkan Potensimu lewat Kegiatan Kampus Terbesar</h3>
                  <p className="text-[10px] text-white/90">Dapatkan sertifikat resmi & jaringan profesional.</p>
                </div>

                {/* SEARCH CHIPS FILTER */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-medium shrink-0 cursor-pointer">Semua</span>
                  <span className="px-3 py-1 rounded-full bg-white text-slate-500 border border-slate-200 text-[10px] hover:text-slate-800 shrink-0 cursor-pointer">Seminar</span>
                  <span className="px-3 py-1 rounded-full bg-white text-slate-500 border border-slate-200 text-[10px] hover:text-slate-800 shrink-0 cursor-pointer">Workshop</span>
                  <span className="px-3 py-1 rounded-full bg-white text-slate-500 border border-slate-200 text-[10px] hover:text-slate-800 shrink-0 cursor-pointer">Seni & Musik</span>
                </div>

                {/* EVENTS LIST FEED */}
                <div className="space-y-3">
                  {events.map((event) => {
                    const isFullStatus = event.quota === 0;
                    return (
                      <div 
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className="bg-white border border-slate-200 hover:border-orange-500 rounded-3xl p-4.5 transition cursor-pointer shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn(
                            "px-2.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider",
                            event.category === "Seminar" ? "bg-cyan-50 text-cyan-600 border border-cyan-100" :
                            event.category === "Workshop" ? "bg-orange-50 text-orange-600 border border-orange-100" : "bg-violet-50 text-violet-600 border border-violet-100"
                          )}>
                            {event.category}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {event.date}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-1">{event.title}</h4>
                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{event.description}</p>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] uppercase font-mono tracking-wider text-slate-400">PO:</span>
                            <span className="text-[10px] text-slate-700 font-semibold">{event.po}</span>
                          </div>

                          {isFullStatus ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[8px] font-semibold bg-red-50 text-red-600 border border-red-100">Waiting List</span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[8px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">Sisa {event.quota} Kursi</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* SUB-VIEW: DETAIL EVENT SCREEN */}
            {selectedEvent && (
              <div className="space-y-4 text-slate-850">
                
                {/* BACK NAVIGATION */}
                <button 
                  onClick={() => setSelectedEvent(null)}
                  className="flex items-center gap-2 text-[10px] text-slate-500 hover:text-slate-800 mb-2 cursor-pointer pt-1 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali ke Daftar Event
                </button>

                {/* GRAPHIC BANNER */}
                <div className="relative h-28 bg-gradient-to-br from-orange-500/20 to-orange-500/10 border border-orange-100 rounded-3xl p-4 flex flex-col justify-end">
                  <div className="absolute top-3 right-3 flex gap-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase bg-orange-500 text-white shadow-xs">
                      {selectedEvent.category}
                    </span>
                    {selectedEvent.status === "Archived" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase bg-red-500 text-white shadow-xs">
                        ARCHIVED
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs tracking-tight font-extrabold text-slate-900 mt-1 leading-snug">{selectedEvent.title}</h3>
                </div>

                {/* EVENT DETAIL SUMMARY METRICS */}
                <div className="grid grid-cols-2 gap-2 bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm">
                  <div className="text-[10px]">
                    <span className="text-slate-400 block text-[9px] font-mono leading-none font-bold uppercase">TANGGAL</span>
                    <span className="text-slate-800 font-bold block mt-1">{selectedEvent.date}</span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-slate-400 block text-[9px] font-mono leading-none font-bold uppercase">TEMPAT</span>
                    <span className="text-slate-800 font-bold truncate block mt-1">{selectedEvent.location}</span>
                  </div>
                </div>

                {/* CORE FLOW ACTIONS: REGISTRATION AND APPROVALS */}
                <div className="space-y-2">
                  
                  {/* FLOW A - REGISTRATION BUTTON */}
                  {selectedEvent.status !== "Archived" && (
                    <button
                      onClick={() => openRegistration(selectedEvent)}
                      className={cn(
                        "w-full py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md",
                        selectedEvent.quota === 0 
                          ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/15" 
                          : "bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/15"
                      )}
                    >
                      {selectedEvent.quota === 0 ? "Masuk Daftar Tunggu (Waiting List) #4" : "Daftar Sekarang"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* FLOW C - PO DEMAND APPROVAL TO STAFF */}
                  {activeRole === "po" && selectedEvent.status !== "Archived" && (
                    <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-orange-500 font-bold uppercase tracking-wider">Lounge Project Officer (PO)</span>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[8px] font-bold font-mono uppercase",
                          selectedEvent.proposal?.status === "Approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                          selectedEvent.proposal?.status === "Pending" ? "bg-amber-50 text-amber-700 border border-amber-100" : 
                          selectedEvent.proposal?.status === "Revision" ? "bg-red-50 text-red-700 border border-red-100" : "bg-slate-100 text-slate-600"
                        )}>
                          Status: {selectedEvent.proposal?.status || "Belum Diajukan"}
                        </span>
                      </div>
                      
                      {(!selectedEvent.proposal || selectedEvent.proposal.status === "Revision") ? (
                        <button
                          onClick={() => setIsProposalCreatorOpen(true)}
                          className="w-full py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-orange-600 hover:text-orange-700 text-[10px] font-bold border border-slate-200 cursor-pointer transition"
                        >
                          {selectedEvent.proposal?.status === "Revision" ? "Ajukan Revisi Proposal" : "Ajukan Persetujuan Proposal"}
                        </button>
                      ) : (
                        <p className="text-[10px] text-slate-500 italic">Proposal sedang diproses oleh Staf Kemahasiswaan Tri Wahyuni.</p>
                      )}
                    </div>
                  )}

                  {/* FLOW E - STAFF DIRECT DECISION COMPONENT */}
                  {activeRole === "staf" && selectedEvent.proposal && (
                    <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">Aksi Verifikasi Staf</span>
                        <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">Pending Verifikasi</span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-2xl text-[10px] border border-slate-200/60">
                        <p className="font-bold text-slate-800">{selectedEvent.proposal.title}</p>
                        <p className="text-slate-550 mt-1">{selectedEvent.proposal.description}</p>
                      </div>

                      {selectedEvent.proposal.status === "Pending" ? (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            onClick={() => handleProposalAction(selectedEvent.id, "Approved")}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] py-1.5 px-2 rounded-xl font-bold cursor-pointer transition"
                          >
                            Setujui Proposal (✓)
                          </button>
                          <button
                            onClick={() => handleProposalAction(selectedEvent.id, "Revision")}
                            className="bg-red-605 hover:bg-red-500 text-white text-[10px] py-1.5 px-2 rounded-xl font-bold cursor-pointer transition"
                          >
                            Minta Revisi (⚠️)
                          </button>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-500 italic">Putusan proposal ini: <span className="font-bold text-emerald-600">{selectedEvent.proposal.status}</span></p>
                      )}
                    </div>
                  )}

                  {/* FLOW D - PO EXCLUSIVE ARCHIVE COMPONENT */}
                  {activeRole === "po" && selectedEvent.status !== "Archived" && (
                    <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-red-500 font-bold uppercase tracking-wider font-mono">Arsip &amp; Evaluasi Akhir</span>
                        <span className="px-2 py-0.5 rounded-full text-[8px] bg-red-50 text-red-600 border border-red-100">Post-Event</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-normal">Pastikan kegiatan telah rampung sebelum mengarsipkan untuk mengunci database selamanya.</p>
                      <button
                        onClick={() => setIsArchiveModalOpen(true)}
                        className="w-full py-1.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] transition cursor-pointer"
                      >
                        Tutup &amp; Arsipkan Event 🔐
                      </button>
                    </div>
                  )}

                  {selectedEvent.status === "Archived" && (
                    <div className="bg-red-50 border border-red-100 p-3.5 rounded-3xl text-red-700 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-red-500 shrink-0" />
                      <span className="text-[10px] leading-relaxed">EVENT DIARSIPKAN DATA TERKUNCI PERMANEN. Tidak dapat dilakukan pendaftaran atau dewan tugas.</span>
                    </div>
                  )}

                </div>

                {/* SPEAKER DETAILS & DESCRIPTION */}
                <div className="space-y-2 bg-white border border-slate-200 rounded-3xl p-4 shadow-xs">
                  <h4 className="text-xs font-bold text-slate-800">Deskripsi Kegiatan</h4>
                  <p className="text-[10px] text-slate-550 leading-relaxed">{selectedEvent.description}</p>
                </div>

                <div className="space-y-1.5 bg-white border border-slate-200 rounded-3xl p-4 shadow-xs">
                  <h4 className="text-xs font-bold text-slate-800">Pembicara / Narasumber</h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedEvent.speakers.map((sp, idx) => (
                      <span key={idx} className="bg-slate-50 py-1 px-3 rounded-full text-[9px] text-slate-700 border border-slate-200">
                        👤 {sp}
                      </span>
                    ))}
                  </div>
                </div>

                {/* AUDIT TIMELINE PROGRESS AND DIVISION TRACK (Panitia/PO/Staff) */}
                {(activeRole === "panitia" || activeRole === "po" || activeRole === "staf") && (
                  <div className="space-y-3 pt-3 border-t border-slate-200">
                    
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800">Progres Kinerja Divisi</h4>
                      <span className="text-[10px] bg-orange-50 border border-orange-100 text-orange-600 font-bold px-2.5 py-0.5 rounded-full">
                        Audit {selectedEvent.divisionProgress.length} Divisi
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {selectedEvent.divisionProgress.map((dp, idx) => (
                        <div key={idx} className="text-[10px] bg-white border border-slate-200 p-3.5 rounded-3xl shadow-sm">
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="font-bold text-slate-800">{dp.name}</span>
                            <div className="flex items-center gap-1.5">
                              <span className={cn(
                                "px-2 py-0.5 rounded-full text-[7px] font-bold tracking-wider uppercase border",
                                dp.status === "On Track" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                dp.status === "Delayed" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-red-50 text-red-700 border-red-200"
                              )}>
                                {dp.status}
                              </span>
                              <span className="font-mono font-bold text-slate-700">{dp.progress}%</span>
                            </div>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div 
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                dp.status === "On Track" ? "bg-emerald-500" :
                                dp.status === "Delayed" ? "bg-amber-500" : "bg-red-500"
                              )}
                              style={{ width: `${dp.progress}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                )}

                {/* INTERACTIVE EVENT RUNDOWN SCHEDULE */}
                <div className="space-y-2.5 pt-3 border-t border-slate-200">
                  <h4 className="text-xs font-bold text-slate-850">Rundown Agenda</h4>
                  <div className="space-y-2">
                    {selectedEvent.rundowns.map((run, index) => (
                      <div key={index} className="flex gap-2.5 bg-white p-3.5 rounded-3xl border border-slate-250/70 text-[10px] shadow-xs text-slate-800">
                        <span className="font-mono font-extrabold text-orange-600 bg-orange-50 border border-orange-100 py-0.5 px-2.5 rounded-full h-fit shrink-0">
                          {run.time}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{run.activity}</p>
                          {run.speaker && <p className="text-[9px] text-slate-400 mt-0.5">Oleh: {run.speaker}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: TASKS KANBAN BOARD */}
            {currentTab === "tasks" && (
              <div className="space-y-4">
                
                {/* ROLE RESTRICTION GUARD */}
                {activeRole === "guest" || activeRole === "mahasiswa" ? (
                  <div className="min-h-[300px] flex flex-col justify-center items-center text-center p-6 bg-white border border-slate-200 rounded-3xl shadow-sm my-4">
                    <div className="bg-red-50 border border-red-100 p-4 rounded-full mb-4 animate-pulse">
                      <Lock className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mb-1">Akses Ditutup</h3>
                    <p className="text-xs text-slate-500 max-w-[240px] leading-relaxed">
                      Fitur manajemen tugas hanya dapat diakses oleh **Panitia**, **PO**, atau **Staf Kemahasiswaan**.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    
                    {/* APP CONFIG HEADER */}
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] text-slate-500 font-semibold font-sans uppercase tracking-wider">
                        Papan SemNas - {tasks.filter((t) => t.eventId === activeEventId).length} tugas aktif
                      </div>
                      
                      {/* ADD BUTTON WITH ARCHIVE CHECK */}
                      {selectedEvent?.status !== "Archived" ? (
                        <button
                          onClick={() => setIsTaskCreatorOpen(true)}
                          className="bg-orange-500 hover:bg-orange-600 p-2 rounded-2xl text-white shadow-md cursor-pointer transition flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-100 font-bold">LOCKED</span>
                      )}
                    </div>

                    {/* KANBAN COLS WRAPPER */}
                    <div className="space-y-4">
                      
                      {/* COL 1: TO DO */}
                      <div className="bg-white/80 border border-slate-200/85 rounded-3xl p-4 space-y-2.5 shadow-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50/60 rounded-2xl border border-red-100/60">
                          <span className="w-2 h-2 rounded-full bg-red-500" />
                          <span className="text-[10px] font-bold text-red-700 uppercase">To Do ({tasks.filter(t => t.status === "To Do").length})</span>
                        </div>
                        
                        <div className="space-y-2">
                          {tasks.filter(t => t.status === "To Do").map(task => (
                            <div key={task.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-orange-400 space-y-2 relative group transition shadow-xs">
                              <div className="flex justify-between items-center">
                                <span className={cn(
                                  "px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase border",
                                  task.priority === "High" ? "bg-red-50 border-red-200 text-red-700" :
                                  task.priority === "Med" ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-cyan-50 border-cyan-200 text-cyan-700"
                                )}>
                                  {task.priority} Priority
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono italic">{task.deadline}</span>
                              </div>
                              <h5 className="text-[11px] font-extrabold text-slate-900">{task.name}</h5>
                              <p className="text-[10px] text-slate-550 leading-relaxed">{task.description}</p>
                              
                              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                <span className="text-[9px] text-orange-600 font-extrabold">Assign: {task.assignee}</span>
                                <button 
                                  onClick={() => moveTask(task.id, "On Progress")}
                                  className="text-[9px] bg-slate-50 hover:bg-orange-500 hover:text-white px-2.5 py-1 rounded-xl text-slate-600 hover:border-transparent transition border border-slate-250 shadow-2xs font-bold cursor-pointer"
                                >
                                  Mulai Kerja &gt;
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* COL 2: ON PROGRESS */}
                      <div className="bg-white/80 border border-slate-200/85 rounded-3xl p-4 space-y-2.5 shadow-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50/60 rounded-2xl border border-amber-100/60">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          <span className="text-[10px] font-bold text-amber-700 uppercase">On Progress ({tasks.filter(t => t.status === "On Progress").length})</span>
                        </div>

                        <div className="space-y-2">
                          {tasks.filter(t => t.status === "On Progress").map(task => (
                            <div key={task.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-orange-400 space-y-2 relative transition shadow-xs animate-none">
                              <div className="flex justify-between items-center">
                                <span className={cn(
                                  "px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase border",
                                  task.priority === "High" ? "bg-red-50 border-red-200 text-red-700" :
                                  task.priority === "Med" ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-cyan-50 border-cyan-200 text-cyan-700"
                                )}>
                                  {task.priority} Priority
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono italic">{task.deadline}</span>
                              </div>
                              <h5 className="text-[11px] font-extrabold text-slate-900">{task.name}</h5>
                              <p className="text-[10px] text-slate-555 leading-relaxed">{task.description}</p>
                              
                              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                <span className="text-[9px] text-orange-600 font-extrabold">Assign: {task.assignee}</span>
                                <div className="flex gap-1.5">
                                  <button 
                                    onClick={() => moveTask(task.id, "To Do")}
                                    className="text-[9px] bg-slate-50 hover:bg-slate-150 px-2.5 py-1 rounded-xl text-slate-600 transition border border-slate-250 cursor-pointer font-bold"
                                  >
                                    &lt; ToDo
                                  </button>
                                  <button 
                                    onClick={() => moveTask(task.id, "Done")}
                                    className="text-[9px] bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 rounded-xl text-white transition cursor-pointer font-bold shadow-2xs"
                                  >
                                    Done ✓
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* COL 3: DONE */}
                      <div className="bg-white/80 border border-slate-200/85 rounded-3xl p-4 space-y-2.5 shadow-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50/60 rounded-2xl border border-emerald-100/60">
                          <span className="w-2 h-2 rounded-full bg-emerald-550" />
                          <span className="text-[10px] font-bold text-emerald-750 uppercase">Selesai / Done ({tasks.filter(t => t.status === "Done").length})</span>
                        </div>

                        <div className="space-y-2">
                          {tasks.filter(t => t.status === "Done").map(task => (
                            <div key={task.id} className="bg-white/80 p-3.5 rounded-2xl border border-slate-200 space-y-2 opacity-80 shadow-2xs">
                              <div className="flex justify-between items-center">
                                <span className="px-2.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-100">
                                  Selesai
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono italic">{task.deadline}</span>
                              </div>
                              <h5 className="text-[11px] font-bold text-slate-450 line-through">{task.name}</h5>
                              
                              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                <span className="text-[9px] text-slate-500">Assign: {task.assignee}</span>
                                <button 
                                  onClick={() => moveTask(task.id, "On Progress")}
                                  className="text-[9px] text-orange-600 hover:underline cursor-pointer font-bold"
                                >
                                  Tinjau Ulang
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                  </div>
                )}

              </div>
            )}

            {/* TAB 3: COORDINATION CHAT TIMELINE */}
            {currentTab === "chat" && (
              <div className="h-full flex flex-col justify-between">
                
                {/* CHECK AUTHORIZATION */}
                {activeRole === "guest" || activeRole === "mahasiswa" ? (
                  <div className="min-h-[300px] flex flex-col justify-center items-center text-center p-6 bg-white border border-slate-200 rounded-3xl shadow-sm my-4">
                    <div className="bg-red-50 border border-red-100 p-4 rounded-full mb-4">
                      <Lock className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mb-1">Akses Ditutup</h3>
                    <p className="text-xs text-slate-500 max-w-[240px] leading-relaxed">
                      Forum percakapan koordinasi ini hanya diperuntukkan bagi **Panitia**, **PO**, atau **Staf**.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col h-[520px]">
                    
                    {/* CHANNEL CHIP SWITCHER */}
                    <div className="flex gap-1.5 pb-2 border-b border-slate-200">
                      {["umum", "humas", "acara"].map((chan) => (
                        <button
                          key={chan}
                          onClick={() => setActiveChatChannel(chan)}
                          className={cn(
                            "px-3 py-1 rounded-full text-[9px] uppercase font-bold tracking-wider cursor-pointer transition",
                            activeChatChannel === chan ? "bg-slate-900 text-white" : "bg-white text-slate-500 border border-slate-200"
                          )}
                        >
                          #{chan}
                        </button>
                      ))}
                    </div>

                    {/* PINNED BANNER */}
                    {chats.some(c => c.isPinned && c.channel === activeChatChannel) && (
                      <div className="bg-orange-50 border-l border-orange-500 px-3 py-2 rounded-2xl text-[10px] mt-2 flex gap-1.5 items-center justify-between shadow-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Pin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <p className="text-slate-800 font-bold truncate">
                            {chats.find(c => c.isPinned && c.channel === activeChatChannel)?.content}
                          </p>
                        </div>
                        <span className="text-[8px] font-bold text-orange-650 shrink-0 uppercase tracking-widest bg-orange-100 px-1.5 py-0.5 rounded">PINNED</span>
                      </div>
                    )}

                    {/* MESSAGE AREA */}
                    <div 
                      ref={chatEndRef}
                      className="flex-1 overflow-y-auto space-y-3.5 mt-3 pr-1"
                    >
                      {chats.filter((c) => c.channel === activeChatChannel).map((msg) => (
                        <div key={msg.id} className="text-[10px] space-y-1">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="font-extrabold text-orange-600 flex items-center gap-1">
                              {msg.sender} 
                              <span className="px-1.5 py-0.2 bg-orange-100 text-orange-700 rounded-lg text-[7px] font-bold">
                                {msg.senderRole}
                              </span>
                            </span>
                            <span className="font-mono text-[9px]">{msg.timestamp}</span>
                          </div>

                          <div className="bg-white p-3 rounded-2xl border border-slate-200 flex items-start justify-between gap-1 shadow-2xs group relative">
                            <p className="text-slate-800 font-medium leading-relaxed">{msg.content}</p>
                            
                            {/* FLOW B.6 CHAT CONVERSION TO TASK ON HOVER/CLICK */}
                            {selectedEvent?.status !== "Archived" && (
                              <button
                                onClick={() => convertChatToTask(msg)}
                                className="bg-slate-50 hover:bg-orange-500 hover:text-white text-slate-500 p-1.5 rounded-xl hover:scale-105 transition border border-slate-200 shadow-2xs shrink-0 cursor-pointer"
                                title="Jadikan Tugas Kanban"
                              >
                                <ClipboardList className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* INPUT SECTION */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                      <input
                        type="text"
                        placeholder="Ketik pesan koordinasi..."
                        value={chatInputMessage}
                        onChange={(e) => setChatInputMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                        className="flex-1 bg-white border border-slate-200 rounded-2xl py-2 px-4 text-xs text-slate-800 font-medium focus:outline-none focus:border-orange-500 placeholder-slate-400 shadow-xs"
                      />
                      <button
                        onClick={handleSendChatMessage}
                        className="bg-orange-500 hover:bg-orange-600 p-2.5 rounded-2xl text-white shadow-md cursor-pointer transition flex items-center justify-center"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* TAB 4: CENTRALIZED NOTIFICATIONS LIST */}
            {currentTab === "notifications" && (
              <div className="space-y-4">
                
                {/* NOTIFICATION CHIP TABS */}
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <div className="flex gap-1.5">
                    <span className="px-3.5 py-1 rounded-full bg-slate-900 text-white text-[9px] font-bold uppercase text-center">Semua</span>
                    {activeRole === "staf" && (
                      <span className="px-3.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[9px] font-bold uppercase text-center">Persetujuan</span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                    {notifications.filter(n => !n.read).length} Unread
                  </span>
                </div>

                {/* NOTIFICATIONS CONTAINER */}
                <div className="space-y-2">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      className={cn(
                        "p-4 rounded-3xl border text-[10px] leading-relaxed transition relative shadow-2xs",
                        notif.read ? "bg-white border-slate-200 text-slate-500" : "bg-orange-50/70 border-orange-200 text-slate-850 font-bold"
                      )}
                    >
                      <div className="flex items-center gap-2 justify-between">
                        <span className={cn(
                          "uppercase text-[7px] font-extrabold tracking-widest px-2 py-0.5 rounded-full border",
                          notif.category === "Persetujuan" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-250/75"
                        )}>
                          {notif.category}
                        </span>
                        <span className="text-[9px] text-slate-400 font-medium">{notif.time}</span>
                      </div>
                      
                      <h4 className="font-extrabold text-slate-900 mt-1.5">{notif.title}</h4>
                      <p className="text-[10px] text-slate-500 font-normal mt-0.5 leading-relaxed">{notif.body}</p>
 
                      {/* STAF ACTION INTERACTIVE ELEMENT FROM NOTIFICATION */}
                      {activeRole === "staf" && notif.category === "Persetujuan" && selectedEvent?.proposal?.status === "Pending" && (
                        <div className="flex gap-2 mt-2 pt-2 border-t border-slate-150">
                          <button
                            onClick={() => handleProposalAction("event-1", "Approved")}
                            className="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-[8px] font-bold text-white rounded-xl shadow-xs cursor-pointer transition"
                          >
                            Setujui Langsung
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB 5: PROFILE SETTINGS & INFO */}
            {currentTab === "profile" && (
              <div className="space-y-4">
                
                {/* PROFILE AVATAR CARD */}
                <div className="bg-white p-5 rounded-3xl border border-slate-250 text-center flex flex-col items-center shadow-sm">
                  <div className="w-14 h-14 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 text-lg font-bold font-mono shadow-xs">
                    {activeRole.toUpperCase().slice(0, 2)}
                  </div>
                  
                  <h3 className="text-sm font-extrabold text-slate-900 mt-3">
                    {activeRole === "staf" && "Ibu Tri Wahyuni, M.TI"}
                    {activeRole === "po" && "Helmi Wirata"}
                    {activeRole === "panitia" && "Siti Rahma"}
                    {activeRole === "mahasiswa" && "Reza Pratama"}
                    {activeRole === "guest" && "Tamu EventHub"}
                  </h3>
                  <p className="text-[9px] text-slate-400 font-mono font-bold mt-0.5">
                    {activeRole === "staf" && "Bidang Kemahasiswaan - NIM: STF-9022"}
                    {activeRole === "po" && "Project Officer - NIM: 2026-0111"}
                    {activeRole === "panitia" && "Panitia Logistik & Acara"}
                    {activeRole === "mahasiswa" && "NIM: NIM-2026-0819 - T. Informatika"}
                    {activeRole === "guest" && "Akun Guest Manual"}
                  </p>
                </div>

                {/* PROFILE SETTINGS CONTROLS */}
                <div className="bg-white p-4.5 rounded-3xl border border-slate-250 text-xs text-slate-700 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">Notifikasi Handphone</span>
                    <span className="w-8 h-4 bg-orange-550 rounded-full flex justify-end p-0.5 items-center cursor-pointer transition">
                      <span className="w-3 h-3 bg-white rounded-full shadow-2xs" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">Kirimi Email Recap Bulanan</span>
                    <span className="w-8 h-4 bg-slate-200 rounded-full flex justify-start p-0.5 items-center cursor-pointer transition">
                      <span className="w-3 h-3 bg-slate-400 rounded-full" />
                    </span>
                  </div>
                </div>

                {/* EXIT SYSTEM */}
                <button
                  onClick={() => {
                    handleRoleChange("guest");
                    setCurrentTab("discover");
                    appendLog("User logged out. Role reset to Guest.");
                  }}
                  className="w-full text-center py-2.5 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-650 border border-red-150 rounded-2xl cursor-pointer transition shadow-xs"
                >
                  Keluar dari Aplikasi / Logout
                </button>

              </div>
            )}

          </div>

          {/* BOTTOM INTERACTIVE NAVIGATION BAR */}
          <nav className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 h-16 px-4 flex justify-between items-center z-40 shadow-lg">
            <button 
              onClick={() => { setCurrentTab("discover"); setSelectedEvent(null); }}
              className={cn(
                "flex flex-col items-center gap-0.5 text-slate-400 hover:text-slate-650 shrink-0 cursor-pointer transition",
                currentTab === "discover" && "text-orange-605 font-bold"
              )}
            >
              <Search className="w-4 h-4" />
              <span className="text-[9px]">Discover</span>
            </button>

            <button 
              onClick={() => setCurrentTab("tasks")}
              className={cn(
                "flex flex-col items-center gap-0.5 text-slate-400 hover:text-slate-650 shrink-0 cursor-pointer transition",
                currentTab === "tasks" && "text-orange-605 font-bold"
              )}
            >
              <CheckSquare className="w-4 h-4" />
              <span className="text-[9px]">Tasks</span>
            </button>

            <button 
              onClick={() => setCurrentTab("chat")}
              className={cn(
                "flex flex-col items-center gap-0.5 text-slate-400 hover:text-slate-650 shrink-0 cursor-pointer transition",
                currentTab === "chat" && "text-orange-605 font-bold"
              )}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="text-[9px]">Chat</span>
            </button>

            <button 
              onClick={() => setCurrentTab("notifications")}
              className={cn(
                "flex flex-col items-center gap-0.5 text-slate-400 hover:text-slate-650 shrink-0 relative cursor-pointer transition",
                currentTab === "notifications" && "text-orange-605 font-bold"
              )}
            >
              <Bell className="w-4 h-4" />
              <span className="text-[9px]">Notif</span>
              {notifications.some(n => !n.read) && (
                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-orange-500 animate-pulse border border-white" />
              )}
            </button>

            <button 
              onClick={() => setCurrentTab("profile")}
              className={cn(
                "flex flex-col items-center gap-0.5 text-slate-400 hover:text-slate-650 shrink-0 cursor-pointer transition",
                currentTab === "profile" && "text-orange-605 font-bold"
              )}
            >
              <User className="w-4 h-4" />
              <span className="text-[9px]">Profile</span>
            </button>
          </nav>

          {/* FLOATING CHATBOT WIDGET CONTROL BUBBLE */}
          <div className="absolute bottom-20 right-4 z-40">
            <button
              onClick={() => setIsAIAssistantOpen(!isAIAssistantOpen)}
              className="bg-orange-500 hover:bg-orange-600 p-3 rounded-full text-white shadow-xl hover:scale-105 transition cursor-pointer ring-4 ring-orange-500/15 flex items-center justify-center"
            >
              <Flame className="w-5 h-5" />
            </button>
          </div>

          {/* CHATBOT POPUP CONTAINER (AI ASSISTANT SEAMLESSLY ACCESSIBLE) */}
          <AnimatePresence>
            {isAIAssistantOpen && (
              <motion.div
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="absolute inset-x-2 bottom-20 top-24 bg-white border border-slate-200/90 rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden"
              >
                
                {/* CHAT HEADER */}
                <div className="bg-slate-50 p-3.5 flex justify-between items-center border-b border-slate-200 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        KampusBot AI
                        <span className="text-[8px] bg-orange-50 border border-orange-100 text-[8px] font-bold text-orange-600 px-1.5 py-0.5 rounded-full">STATE-AWARE</span>
                      </h4>
                      <p className="text-[8px] text-slate-550">Selalu sedia membantumu mengoordinasikan event</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsAIAssistantOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* MESSAGES SCROLLER */}
                <div 
                  ref={aiChatEndRef}
                  className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-[11px] leading-relaxed"
                >
                  {aiChatHistory.map((h, i) => (
                    <div 
                      key={i}
                      className={cn(
                        "p-3 rounded-2xl max-w-[85%] border",
                        h.role === "user" 
                          ? "bg-slate-900 text-white self-end ml-auto border-transparent rounded-tr-none shadow-xs font-medium" 
                          : "bg-slate-50 text-slate-800 self-start border-slate-200 rounded-tl-none font-medium shadow-2xs"
                      )}
                    >
                      <span className="text-[8px] block mb-0.5 uppercase tracking-wider font-extrabold font-mono">
                        {h.role === "user" ? (
                          <span className="text-slate-400">Kamu</span>
                        ) : (
                          <span className="text-orange-600 font-extrabold flex items-center gap-1">KampusBot (AI)</span>
                        )}
                      </span>
                      <p className="whitespace-pre-wrap">{h.content}</p>
                    </div>
                  ))}
                  
                  {aiThinking && (
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 self-start mr-auto flex items-center gap-2 animate-pulse w-fit">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                      Asisten sedang menganalisis State &amp; menyusun arahan...
                    </div>
                  )}
                </div>

                {/* AI INPUT WRAPPER */}
                <form 
                  onSubmit={handleAskAIAssistant}
                  className="p-2 border-t border-slate-200 bg-slate-50 flex gap-2 items-center"
                >
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Tanya asisten (Bahasa Indonesia)..."
                    className="flex-1 bg-white border border-slate-200 rounded-2xl py-2 px-4 text-xs text-slate-850 font-medium focus:outline-none focus:border-orange-550 placeholder-slate-400 shadow-xs"
                  />
                  <button
                    type="submit"
                    className="bg-orange-500 hover:bg-orange-600 p-2 text-white shadow-md cursor-pointer transition rounded-2xl flex items-center justify-center shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

              </motion.div>
            )}
          </AnimatePresence>

          {/* ALL INTERACTION MODAL POPUPS */}

          {/* MODAL 1: EVENT REGISTRATION FORM */}
          {isRegisterOpen && selectedEvent && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
              <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-[340px] p-5 space-y-4 shadow-2xl">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">Formulir Pendaftaran Event</h3>
                  <button onClick={() => setIsRegisterOpen(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={submitRegistration} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Lengkap</label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Masukkan nama"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none focus:border-orange-500 shadow-3xs font-medium"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Alamat Email</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="email@kampus.ac.id"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none focus:border-orange-500 shadow-3xs font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">No HP / Telp</label>
                    <input
                      type="text"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="0812..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none focus:border-orange-500 shadow-3xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Asal Lembaga / NIM</label>
                    <input
                      type="text"
                      value={regInstitution}
                      onChange={(e) => setRegInstitution(e.target.value)}
                      placeholder={activeRole === "mahasiswa" ? "NIM-2026-0819" : "Nama Institusi"}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none focus:border-orange-500 shadow-3xs font-medium"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsRegisterOpen(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-2xl text-xs font-bold transition shadow-3xs"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-orange-500 hover:bg-orange-600 py-2.5 rounded-2xl text-xs font-extrabold text-white transition shadow-sm"
                    >
                      {selectedEvent.quota === 0 ? "Daftar Tunggu" : "Kirim Pendaftaran"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL 2: TASK CREATOR (FLOW B) */}
          {isTaskCreatorOpen && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
              <div className="bg-white border border-slate-200 rounded-3xl w-full p-5 space-y-4 shadow-2xl">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">Buat Tugas Baru (Jobdesk)</h3>
                  <button onClick={() => setIsTaskCreatorOpen(false)} className="text-slate-400 hover:text-slate-655 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
                  
                  {taskErrorMessage && (
                    <div className="bg-red-50 border border-red-150 p-2.5 rounded-2xl text-red-655 font-bold leading-relaxed text-[10px]">
                      {taskErrorMessage}
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Tugas</label>
                    <input
                      type="text"
                      value={newTaskName}
                      onChange={(e) => { setNewTaskName(e.target.value); setTaskErrorMessage(""); }}
                      placeholder="Masukkan nama tugas"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none focus:border-orange-500 font-medium shadow-3xs"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Divisi</label>
                      <select
                        value={newTaskDivision}
                        onChange={(e) => setNewTaskDivision(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-2.5 text-slate-800 focus:outline-none font-medium text-[11px]"
                      >
                        <option>Acara</option>
                        <option>Humas</option>
                        <option>Konsumsi</option>
                        <option>Perlengkapan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Prioritas (Priority)</label>
                      <select
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-2.5 text-slate-800 focus:outline-none font-medium text-[11px]"
                      >
                        <option value="High">Tinggi (High)</option>
                        <option value="Med">Sedang (Med)</option>
                        <option value="Low">Rendah (Low)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Batas Waktu (Deadline)</label>
                      <input
                        type="date"
                        value={newTaskDeadline}
                        onChange={(e) => { setNewTaskDeadline(e.target.value); setTaskErrorMessage(""); }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-2 text-slate-800 focus:outline-none font-medium text-[10px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Assignee Anggota</label>
                      <input
                        type="text"
                        value={newTaskAssignee}
                        onChange={(e) => { setNewTaskAssignee(e.target.value); setTaskErrorMessage(""); }}
                        placeholder="Nama penanggungjawab"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-2.5 text-slate-800 focus:outline-none font-medium text-[11px] shadow-3xs"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Keterangan Deskripsi</label>
                    <textarea
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      placeholder="Tulis instruksi kerja detil..."
                      className="w-full h-16 bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none resize-none font-medium shadow-3xs"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsTaskCreatorOpen(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-605 py-2.5 rounded-2xl font-bold transition shadow-3xs cursor-pointer text-center"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-orange-550 hover:bg-orange-500 text-white font-extrabold py-2.5 rounded-2xl shadow-sm transition"
                    >
                      Simpan Tugas
                    </button>
                  </div>

                </form>
              </div>
            </div>
          )}

          {/* MODAL 3: PROPOSAL DOKUMEN CREATOR (FLOW C) */}
          {isProposalCreatorOpen && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
              <div className="bg-white border border-slate-200 rounded-3xl w-full p-5 space-y-4 shadow-2xl">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">Ajukan Dokumen Proposal</h3>
                  <button onClick={() => setIsProposalCreatorOpen(false)} className="text-slate-400 hover:text-slate-655 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmitProposal} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama / Judul Proposal</label>
                    <input
                      type="text"
                      value={newPropTitle}
                      onChange={(e) => setNewPropTitle(e.target.value)}
                      placeholder="Masukkan nama proposal"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none focus:border-orange-500 font-medium shadow-3xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Rincian Deskripsi Singkat</label>
                    <textarea
                      value={newPropDesc}
                      onChange={(e) => setNewPropDesc(e.target.value)}
                      placeholder="Keterangan singkat pengajuan..."
                      className="w-full h-16 bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none resize-none font-medium shadow-3xs"
                      required
                    />
                  </div>

                  {/* DROPZONE DUMMY PRECISE SPEC */}
                  <div className="border-2 border-dashed border-slate-200 hover:border-orange-500 bg-slate-50/55 rounded-3xl p-5 text-center cursor-pointer transition">
                    <FileText className="w-6 h-6 text-orange-500 mx-auto mb-1.5 animate-pulse" />
                    <span className="text-[10px] text-orange-600 block font-extrabold">Klik atau Seret Dokumen PDF</span>
                    <span className="text-[8px] text-slate-400 block mt-0.5">Dukung: .PDF, .JPG maksimal 10MB</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsProposalCreatorOpen(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-2xl font-bold transition shadow-3xs"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-extrabold py-2.5 rounded-2xl shadow-sm transition flex items-center justify-center cursor-pointer"
                    >
                      {isUploading ? "Mengunggah..." : "Ajukan ke Staf"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL 4: PO EVALUATE & ARCHIVE EVENT (FLOW D) */}
          {isArchiveModalOpen && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4 font-sans">
              <div className="bg-white border border-slate-200 rounded-3xl w-full p-5 space-y-4 shadow-2xl">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Lock className="text-red-500 w-4 h-4" />
                    Konfirmasi Penutupan Event
                  </h3>
                  <button onClick={() => setIsArchiveModalOpen(false)} className="text-slate-400 hover:text-slate-655 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleArchiveEvent} className="space-y-3.5 text-xs">
                  
                  {/* ATTENTION SCARY WARNING */}
                  <div className="bg-orange-50 border border-orange-200 p-3 rounded-2xl text-orange-700 font-bold leading-normal text-[10px]">
                    ⚠️ Peringatan: Setelah diarsipkan, semua data (rundown, evaluasi, jobdesk, keuangan) akan dikunci permanen. Tindakan tidak dapat dibatalkan!
                  </div>

                  <div className="space-y-1">
                    <label className="block font-bold text-slate-700">Rating Evaluasi Acara</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((stars) => (
                        <button
                          type="button"
                          key={stars}
                          onClick={() => setArchiveRating(stars)}
                          className="cursor-pointer hover:scale-110 transition p-1"
                        >
                          <Star className={cn(
                            "w-5 h-5 transition",
                            stars <= archiveRating ? "text-amber-500 fill-amber-400" : "text-slate-300"
                          )} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Lessons Learned (Umpan Balik)</label>
                    <textarea
                      value={archiveLessons}
                      onChange={(e) => setArchiveLessons(e.target.value)}
                      placeholder="Apa kelebihan dan kendala operasional yang dihadapi tim?"
                      className="w-full h-16 bg-slate-50 border border-slate-200 rounded-2xl py-2 px-3.5 text-slate-800 focus:outline-none resize-none font-medium shadow-3xs animate-none"
                      required
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsArchiveModalOpen(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-2xl font-bold transition shadow-3xs"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-red-600 hover:bg-red-500 text-white font-extrabold py-2.5 rounded-2xl shadow-sm transition"
                    >
                      Kunci &amp; Arsipkan ✓
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL 5: SUCCESS MODAL WITH QR TICKET (FLOW A SUCCESS) */}
          <AnimatePresence>
            {isSuccessModalOpen && registeredTicket && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4"
              >
                <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-[340px] p-5 text-center space-y-4 shadow-2xl">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-150 mx-auto flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {registeredTicket.waitingList ? "Terdaftar di Daftar Tunggu!" : "Sukses Mendapatkan Tiket!"}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1 font-semibold">
                      {registeredTicket.waitingList 
                        ? `Kamu masuk daftar tunggu #4 untuk "${registeredTicket.eventName}".`
                        : `Tiket resmi berkode QR telah terbit otomatis & dikirimkan ke email.`}
                    </p>
                  </div>

                  {/* QR GRAPHIC TICKET EMBEDDED */}
                  <div className="bg-slate-50 p-3.5 rounded-2xl inline-block border border-slate-200 shadow-3xs">
                    {/* fallback mock matrix QR */}
                    <QrCode className="w-24 h-24 text-slate-900 mx-auto animate-pulse" />
                    <span className="text-[10px] text-orange-650 block font-mono font-black mt-1.5">{registeredTicket.ticketId}</span>
                  </div>

                  <div className="bg-white text-[10px] p-3 rounded-2xl border border-slate-200 text-left space-y-1">
                    <p className="text-slate-500">Pendaftar: <span className="text-slate-800 font-extrabold block">{registeredTicket.userName}</span></p>
                    <p className="text-slate-500">Kegiatan: <span className="text-orange-600 font-extrabold block">{registeredTicket.eventName}</span></p>
                  </div>

                  {/* CALENDAR & SHARE CONTROLS AND CONFIRM */}
                  <div className="flex gap-2">
                    <button 
                      onClick={() => alert("Ditambahkan ke Google Calendar kesiswaan mu!")}
                      className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center gap-1 font-bold shadow-3xs transition cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-orange-600" />
                      + Kalender
                    </button>
                    <button 
                      onClick={() => {
                        setIsSuccessModalOpen(false);
                        setCurrentTab("discover");
                        setSelectedEvent(null);
                      }}
                      className="flex-1 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-[10px] shadow-sm transition"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </main>

    </div>
  );
}
