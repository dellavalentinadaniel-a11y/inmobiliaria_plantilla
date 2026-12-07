import React, { useState, useEffect } from 'react';
import { 
  Home, 
  PlusCircle, 
  Search, 
  Bell, 
  LogOut, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Filter, 
  MapPin, 
  Camera, 
  Trash2, 
  Edit, 
  FileText, 
  X, 
  Eye, 
  EyeOff, 
  User, 
  Phone, 
  Globe, 
  MessageCircle,
  Briefcase,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowRight,
  Bold,
  Italic,
  Heading,
  Quote,
  List as ListIcon,
  BarChart3,
  TrendingUp
} from 'lucide-react';
import { 
  addProperty, 
  getProperties, 
  updateProperty, 
  deleteProperty, 
  updateAgent, 
  getAgents,
  getBlogPosts,
  addBlogPost,
  updateBlogPost,
  deleteBlogPost
} from '../services/dataService';
import { Property, Contract, Agent, VisibilitySettings, BlogPost } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { DashboardAnalytics } from './DashboardAnalytics';
import { BRAND } from '../config/brand';
import { CrmSection, CrmView, FeaturedStar, usePropertyStats, useUnreadCounts } from './crm/CrmSection';
import { crm, money, propertyCode, TYPE_LABEL, initials } from '../services/crmStore';
import { AgentProfileEditor } from './AgentProfileEditor';
import { MOCK_AGENTS } from '../services/mockData';
import { useAgentProfiles, getSessionAgentId } from '../services/agentProfiles';
import { UserRoundPen } from 'lucide-react';
import { PublicationFields, TagsField, RequirementsField, SeoPanel, ListingExtras, emptyExtras, finalSlug } from './PropertyEditorExtras';
import { LayoutDashboard, Users, Inbox, KanbanSquare, CalendarDays, Handshake, UsersRound, PieChart, History, Menu } from 'lucide-react';

type PropertyTab = 'sales' | 'availableRentals' | 'rentedProperties';
type Tab = PropertyTab | 'blogManager' | 'analytics' | 'perfil' | CrmView;
const CRM_TABS: CrmView[] = ['resumen', 'clientes', 'formularios', 'crm', 'agenda', 'operaciones', 'equipo', 'reportes', 'trazabilidad'];
const isCrmTab = (t: Tab): t is CrmView => (CRM_TABS as string[]).includes(t);
const isPropertyTab = (t: Tab): t is PropertyTab => t === 'sales' || t === 'availableRentals' || t === 'rentedProperties';

const NAV_GROUPS: { title: string; items: { id: Tab; label: string; icon: React.ElementType }[] }[] = [
  { title: 'Gestión', items: [
    { id: 'perfil', label: 'Mi perfil', icon: UserRoundPen },
    { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
    { id: 'sales', label: 'Propiedades en Venta', icon: Briefcase },
    { id: 'availableRentals', label: 'Alquileres sin Alquilar', icon: Home },
    { id: 'rentedProperties', label: 'Propiedades Alquiladas', icon: CheckCircle2 },
    { id: 'blogManager', label: 'Artículos de Blog', icon: FileText },
  ] },
  { title: 'Comercial', items: [
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'formularios', label: 'Formularios web', icon: Inbox },
    { id: 'crm', label: 'CRM de consultas', icon: KanbanSquare },
    { id: 'agenda', label: 'Agenda de visitas', icon: CalendarDays },
    { id: 'operaciones', label: 'Operaciones', icon: Handshake },
  ] },
  { title: 'Análisis', items: [
    { id: 'equipo', label: 'Equipo', icon: UsersRound },
    { id: 'analytics', label: 'Estadísticas e Informes', icon: BarChart3 },
    { id: 'reportes', label: 'Reportes comerciales', icon: PieChart },
    { id: 'trazabilidad', label: 'Trazabilidad', icon: History },
  ] },
];

export const AgentDashboard: React.FC = () => {
  // Al iniciar sesión el panel abre en "Mi perfil".
  const [activeTab, setActiveTab] = useState<Tab>('perfil');
  const sessionAgentId = getSessionAgentId();
  const [profileAgentId, setProfileAgentId] = useState(sessionAgentId);
  const agentProfiles = useAgentProfiles();
  const me = agentProfiles.find(a => a.id === sessionAgentId) || agentProfiles[0];
  const [searchQuery, setSearchQuery] = useState('');
  const [sideOpen, setSideOpen] = useState(false);
  const unread = useUnreadCounts();
  const propStats = usePropertyStats();
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [showContractModal, setShowContractModal] = useState(false);
  const [contractProperty, setContractProperty] = useState<Property | null>(null);
  const [contractForm, setContractForm] = useState<Contract>({
    startDate: '',
    endDate: '',
    increaseIntervalMonths: 6
  });

  const [currentAgent, setCurrentAgent] = useState<Agent | null>(null);
  const [profileForm, setProfileForm] = useState<Partial<Agent>>({});

  const [newProperty, setNewProperty] = useState({
    title: '',
    price: 0,
    type: 'Apartment' as 'Apartment' | 'House' | 'Condo' | 'Land',
    operation: 'Sale' as 'Sale' | 'Rent',
    location: '',
    description: '',
    beds: 0,
    baths: 0,
    sqft: 0,
  });
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  // Publicación, etiquetas, requisitos y SEO de la propiedad que se está editando.
  const [extras, setExtras] = useState<ListingExtras>(() => emptyExtras(getSessionAgentId()));
  const patchExtras = (patch: Partial<ListingExtras>) => setExtras(prev => ({ ...prev, ...patch }));
  const [customFeature, setCustomFeature] = useState('');
  const [customFeaturesList, setCustomFeaturesList] = useState<string[]>([]);

  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [activeProperties, setActiveProperties] = useState<Property[]>([]);
  const [stats, setStats] = useState({ available: 0, sold: 0, rented: 0 });

  // Blog states
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [blogPreviewPost, setBlogPreviewPost] = useState<BlogPost | null>(null);
  const [blogSearchQuery, setBlogSearchQuery] = useState('');
  const [editorActiveTab, setEditorActiveTab] = useState<'editor' | 'preview'>('editor');
  
  const [newBlogPost, setNewBlogPost] = useState({
    title: '',
    excerpt: '',
    content: '',
    author: '',
    category: 'Tendencias',
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
    date: ''
  });

  const predefinedFeatures = ['Cochera', 'Piscina', 'Balcón', 'Seguridad 24hs', 'Gimnasio', 'SUM'];

  useEffect(() => {
    const fetchProps = async () => {
      const props = await getProperties();
      setActiveProperties(props);
      updateStats(props);
    };

    const fetchBlogData = async () => {
      const posts = await getBlogPosts();
      setBlogPosts(posts);
    };

    const fetchAgentData = async () => {
      const agents = await getAgents();
      // Mocking current user as the first agent ('a1')
      const agent = agents.find(a => a.id === 'a1') || agents[0];
      setCurrentAgent(agent);
      setProfileForm({
        ...agent,
        visibilitySettings: agent.visibilitySettings || {
          name: true,
          photo: true,
          position: true,
          profession: true,
          description: true,
          email: true,
          phone: true,
          whatsapp: true,
          website: true
        }
      });
    };

    fetchProps();
    fetchBlogData();
    fetchAgentData();
  }, []);

  const handleProfileChange = (field: keyof Agent, value: any) => {
    setProfileForm(prev => ({ ...prev, [field]: value }));
  };

  const handleVisibilityToggle = (field: keyof VisibilitySettings) => {
    setProfileForm(prev => {
      if (!prev.visibilitySettings) return prev;
      return {
        ...prev,
        visibilitySettings: {
          ...prev.visibilitySettings,
          [field]: !prev.visibilitySettings[field]
        }
      };
    });
  };

  const handleSaveProfile = async () => {
    if (!currentAgent) return;
    const success = await updateAgent(currentAgent.id, profileForm);
    if (success) {
      setCurrentAgent({ ...currentAgent, ...profileForm } as Agent);
      alert('Perfil actualizado con éxito');
    }
  };

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleProfileChange('photo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateStats = (props: Property[]) => {
    const available = props.filter(p => p.status === 'available').length;
    const sold = props.filter(p => p.status === 'sold').length;
    const rented = props.filter(p => p.status === 'rented').length;
    setStats({ available, sold, rented });
  };

  const generateTasks = (props: Property[]) => {
    const tasks: any[] = [];
    const today = new Date();

    props.forEach(p => {
      if (p.contract) {
        const endDate = new Date(p.contract.endDate);
        const startDate = new Date(p.contract.startDate);
        
        // Finalización de contrato (30 días antes)
        const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= 30) {
          tasks.push({
            title: `Contrato finaliza en ${diffDays} días: ${p.title}`,
            time: `Vence el ${p.contract.endDate}`,
            type: 'alert',
            icon: AlertCircle,
            bg: 'bg-accent-50',
            color: 'text-blue-800 dark:text-accent-400'
          });
        }

        // Aumento de valor
        const monthsDiff = (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth());
        if (monthsDiff > 0 && monthsDiff % p.contract.increaseIntervalMonths === 0 && today.getDate() <= 5) {
          tasks.push({
            title: `Aumento de valor pendiente: ${p.title}`,
            time: `Corresponde aumento cada ${p.contract.increaseIntervalMonths} meses`,
            type: 'status',
            icon: TrendingUp,
            bg: 'bg-orange-50',
            color: 'text-orange-600'
          });
        }
      }
    });

    // Default tasks if none
    if (tasks.length === 0) {
      tasks.push({ title: 'Sin tareas urgentes de contratos', time: 'Todo al día', type: 'status', icon: CheckCircle2, bg: 'bg-green-50', color: 'text-green-600' });
    }

    return tasks;
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta propiedad?')) {
      const success = await deleteProperty(id);
      if (success) {
        crm.logPropertyChange('Propiedad eliminada', id, activeProperties.find(p => p.id === id)?.title || '');
        const updated = activeProperties.filter(p => p.id !== id);
        setActiveProperties(updated);
        updateStats(updated);
      }
    }
  };

  const handleEdit = (property: Property) => {
    setEditingProperty(property);
    setNewProperty({
      title: property.title,
      price: property.price,
      type: property.type,
      operation: property.operation,
      location: property.location,
      description: property.description,
      beds: property.beds,
      baths: property.baths,
      sqft: property.sqft,
    });
    setCoverImage(property.imageUrl);
    setGalleryImages(property.images);
    setSelectedFeatures(property.features.filter(f => predefinedFeatures.includes(f)));
    setCustomFeaturesList(property.features.filter(f => !predefinedFeatures.includes(f)));
    const hasAgent = property.hasAgent !== false && !!property.agent?.name;
    setExtras({
      status: property.status,
      published: property.published !== false,
      agentId: hasAgent ? (MOCK_AGENTS.find(a => a.name === property.agent.name)?.id || '') : '',
      tags: property.tags || [],
      requirements: property.requirements || [],
      seo: { ...property.seo },
      // Una publicación existente conserva su dirección: el slug no cambia solo.
      slugTouched: !!property.seo?.slug,
    });
    setShowForm(true);
  };

  const handleAddContract = (property: Property) => {
    setContractProperty(property);
    if (property.contract) {
      setContractForm(property.contract);
    } else {
      setContractForm({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0],
        increaseIntervalMonths: 6
      });
    }
    setShowContractModal(true);
  };

  const handleSaveContract = async () => {
    if (!contractProperty) return;
    const success = await updateProperty(contractProperty.id, { contract: contractForm });
    if (success) {
      const updated = activeProperties.map(p => p.id === contractProperty.id ? { ...p, contract: contractForm } : p);
      setActiveProperties(updated);
      setShowContractModal(false);
      setContractProperty(null);
    }
  };

  const handleUpdateStatus = async (property: Property, status: 'available' | 'sold' | 'rented') => {
    const success = await updateProperty(property.id, { status });
    if (success) {
      crm.logPropertyChange(`Estado cambiado a ${status === 'available' ? 'Disponible' : status === 'sold' ? 'Vendida' : 'Alquilada'}`, property.id, property.title);
      const updatedProperties = activeProperties.map(p => p.id === property.id ? {...p, status} : p);
      setActiveProperties(updatedProperties);
      updateStats(updatedProperties);
    }
  };

  const handleTogglePublished = async (property: Property) => {
    const published = property.published === false;
    if (await updateProperty(property.id, { published })) {
      crm.logPropertyChange(published ? 'Publicación visible en la web' : 'Publicación oculta de la web', property.id, property.title);
      setActiveProperties(prev => prev.map(p => p.id === property.id ? { ...p, published } : p));
    }
  };

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      const filesArray: File[] = Array.from(files);
      filesArray.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newImages.push(reader.result as string);
          if (newImages.length === filesArray.length) {
            setGalleryImages(prev => [...prev, ...newImages]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const startNewProperty = (operation: 'Sale' | 'Rent') => {
    setEditingProperty(null);
    setNewProperty({ title: '', price: 0, type: 'Apartment', operation, location: '', description: '', beds: 0, baths: 0, sqft: 0 });
    setCoverImage(null);
    setGalleryImages([]);
    setSelectedFeatures([]);
    setCustomFeaturesList([]);
    setExtras(emptyExtras(sessionAgentId));
    setShowForm(true);
  };

  const takenSlugs = activeProperties
    .filter(p => p.id !== editingProperty?.id)
    .map(p => p.seo?.slug || '')
    .filter(Boolean);

  /** Campos de publicación, etiquetas, requisitos y SEO que se guardan con la propiedad. */
  const listingFields = (): Partial<Property> => {
    const features = [...selectedFeatures, ...customFeaturesList];
    const profile = agentProfiles.find(a => a.id === extras.agentId);
    const original = MOCK_AGENTS.find(a => a.id === extras.agentId);
    return {
      status: extras.status === 'available' ? 'available' : newProperty.operation === 'Sale' ? 'sold' : 'rented',
      published: extras.published,
      hasAgent: !!profile,
      agent: profile
        ? { name: original?.name || profile.name, phone: profile.phone, photo: profile.photo }
        : { name: '', phone: BRAND.phone.display, photo: BRAND.logoUrl },
      tags: extras.tags,
      requirements: extras.requirements.map(r => ({ name: r.name, ...(r.detail?.trim() ? { detail: r.detail.trim() } : {}) })),
      seo: { ...extras.seo, slug: finalSlug({ ...newProperty, features }, extras.tags, extras, takenSlugs) },
    };
  };

  const handleCreateProperty = async () => {
    if (editingProperty) {
      const updates: Partial<Property> = {
        ...newProperty,
        imageUrl: coverImage || editingProperty.imageUrl,
        images: galleryImages,
        features: [...selectedFeatures, ...customFeaturesList],
        ...listingFields(),
      };
      await updateProperty(editingProperty.id, updates);
      crm.logPropertyChange('Publicación actualizada', editingProperty.id, newProperty.title);
    } else {
      const propertyToCreate: Omit<Property, 'id'> = {
        ...newProperty,
        currency: newProperty.operation === 'Sale' ? 'USD' : 'ARS',
        coordinates: { lat: 0, lng: 0 },
        imageUrl: coverImage || 'https://picsum.photos/800/600?random=100',
        images: galleryImages,
        features: [...selectedFeatures, ...customFeaturesList],
        agent: { name: '', phone: '', photo: '' },
        status: 'available',
        ...listingFields(),
      } as Omit<Property, 'id'>;
      const created = await addProperty(propertyToCreate);
      crm.log('Nueva publicación en línea', created ? created.title : propertyToCreate.title);
    }
    setShowForm(false);
    setEditingProperty(null);
    const props = await getProperties();
    setActiveProperties(props);
    updateStats(props);
    // Reset form
    setNewProperty({ title: '', price: 0, type: 'Apartment', operation: 'Sale', location: '', description: '', beds: 0, baths: 0, sqft: 0 });
    setSelectedFeatures([]);
    setCustomFeaturesList([]);
    setCustomFeature('');
    setCoverImage(null);
    setGalleryImages([]);
  };

  // Blog Management handlers
  const handleSaveBlogPost = async () => {
    if (!newBlogPost.title.trim()) {
      alert('Por favor, ingresá un título para el artículo.');
      return;
    }
    
    if (!newBlogPost.excerpt.trim()) {
      alert('Por favor, ingresá un resumen descriptivo.');
      return;
    }

    const postData: Omit<BlogPost, 'id'> = {
      title: newBlogPost.title,
      excerpt: newBlogPost.excerpt,
      content: newBlogPost.content || 'Sin contenido.',
      author: newBlogPost.author || currentAgent?.name || BRAND.name,
      category: newBlogPost.category || 'Tendencias',
      imageUrl: newBlogPost.imageUrl || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
      date: newBlogPost.date || new Date().toISOString().split('T')[0]
    };

    if (editingBlogPost) {
      const success = await updateBlogPost(editingBlogPost.id, postData);
      if (success) {
        setBlogPosts(prev => prev.map(p => p.id === editingBlogPost.id ? { ...p, ...postData } : p));
        alert('Artículo actualizado con éxito');
      }
    } else {
      const created = await addBlogPost(postData);
      if (created) {
        setBlogPosts(prev => [...prev, created]);
        alert('Artículo publicado con éxito');
      }
    }
    
    setShowBlogForm(false);
    setEditingBlogPost(null);
  };

  const handleEditBlogPost = (post: BlogPost) => {
    setEditingBlogPost(post);
    setNewBlogPost({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      author: post.author,
      category: post.category,
      imageUrl: post.imageUrl,
      date: post.date
    });
    setEditorActiveTab('editor');
    setShowBlogForm(true);
  };

  const handleDeleteBlogPost = async (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este artículo de blog?')) {
      const success = await deleteBlogPost(id);
      if (success) {
        setBlogPosts(prev => prev.filter(p => p.id !== id));
      }
    }
  };

  const parseMarkdown = (text: string) => {
    if (!text) return <p className="text-gray-400 italic">Comenzá a escribir para ver la vista previa aquí...</p>;
    
    return text.split('\n').map((line, i) => {
      if (line.startsWith('### ')) {
        return <h3 key={i} className="text-xl font-bold text-gray-900 mt-6 mb-3 dark:text-white">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={i} className="text-2xl font-black text-gray-900 mt-8 mb-4 dark:text-white">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('# ')) {
        return <h1 key={i} className="text-3xl font-black text-gray-900 mt-8 mb-4 dark:text-white">{line.replace('# ', '')}</h1>;
      }
      if (line.startsWith('> ')) {
        return <blockquote key={i} className="border-l-4 border-accent-500 pl-4 py-1.5 my-4 text-gray-600 italic font-medium bg-accent-50/50 rounded-r-xl dark:text-gray-300">{line.replace('> ', '')}</blockquote>;
      }
      if (line.startsWith('- ')) {
        return <li key={i} className="ml-6 list-disc my-1.5 text-gray-700 leading-relaxed dark:text-gray-200">{line.replace('- ', '')}</li>;
      }
      if (!line.trim()) {
        return <div key={i} className="h-4"></div>;
      }

      // Handle simple **bold** and *italic*
      if (line.includes('**') || line.includes('*')) {
        const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
        return (
          <p key={i} className="text-gray-700 leading-relaxed my-3 dark:text-gray-200">
            {parts.map((part, pi) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={pi} className="font-extrabold text-gray-900 dark:text-white">{part.slice(2, -2)}</strong>;
              }
              if (part.startsWith('*') && part.endsWith('*')) {
                return <em key={pi} className="italic text-gray-800 dark:text-gray-100">{part.slice(1, -1)}</em>;
              }
              return part;
            })}
          </p>
        );
      }

      return <p key={i} className="text-gray-700 leading-relaxed my-3 dark:text-gray-200">{line}</p>;
    });
  };

  const insertMarkdownText = (tag: 'bold' | 'italic' | 'heading' | 'quote' | 'list') => {
    // Basic text generator to append helpers to editing model
    const textarea = document.getElementById('blog-content-editor') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const fullText = newBlogPost.content;
    const selectedText = fullText.substring(start, end);

    let replacement = '';
    if (tag === 'bold') replacement = `**${selectedText || 'texto en negrita'}**`;
    else if (tag === 'italic') replacement = `*${selectedText || 'texto en cursiva'}*`;
    else if (tag === 'heading') replacement = `\n### ${selectedText || 'Título'}\n`;
    else if (tag === 'quote') replacement = `\n> ${selectedText || 'Cita destacada'}\n`;
    else if (tag === 'list') replacement = `\n- ${selectedText || 'Elemento de lista'}\n`;

    const nextContent = fullText.substring(0, start) + replacement + fullText.substring(end);
    setNewBlogPost(prev => ({ ...prev, content: nextContent }));
    
    // Reset focus
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 50);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans dark:bg-gray-950">
      {/* Sidebar */}
      <div onClick={() => setSideOpen(false)} className={`lg:hidden fixed inset-0 z-[55] bg-gray-950/50 transition-opacity ${sideOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
      <aside className={`fixed lg:static inset-y-0 left-0 z-[60] lg:z-auto w-72 shrink-0 bg-white border-r border-gray-100 flex flex-col shadow-sm transition-transform lg:translate-x-0 dark:bg-gray-900 dark:border-gray-800 ${sideOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-6 py-6 border-b border-gray-100 flex items-center space-x-3 dark:border-gray-800">
          {BRAND.logoUrl
            ? <img src={BRAND.logoUrl} alt="" className="w-10 h-10 rounded-xl object-cover shadow-md" />
            : <div className="w-10 h-10 bg-accent-600 rounded-xl flex items-center justify-center text-blue-950 font-black text-sm shadow-lg">{BRAND.monogram}</div>}
          <div className="leading-tight">
            <span className="block font-black text-lg text-gray-900 tracking-tight dark:text-white">{BRAND.name}</span>
            <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400">Panel de control</span>
          </div>
        </div>

        <nav className="flex-grow px-4 py-4 overflow-y-auto">
          {NAV_GROUPS.map(group => (
            <div key={group.title} className="mb-3">
              <p className="px-3 pt-2 pb-1.5 text-[11px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">{group.title}</p>
              {group.items.map((item) => {
                const badge = item.id === 'formularios' ? unread.formularios : item.id === 'crm' ? unread.crm : 0;
                const on = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowForm(false);
                      setShowBlogForm(false);
                      setEditingBlogPost(null);
                      setBlogPreviewPost(null);
                      setSideOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors group ${
                      on
                        ? 'bg-blue-50 text-blue-900 font-bold shadow-[inset_3px_0_0_#0e7490] dark:bg-blue-950/70 dark:text-accent-300 dark:shadow-[inset_3px_0_0_#22d3ee]'
                        : 'text-gray-600 font-medium hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
                    }`}
                  >
                    <item.icon className={`w-[18px] h-[18px] shrink-0 ${on ? 'text-blue-800 dark:text-accent-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200'}`} />
                    <span className="truncate">{item.label}</span>
                    {badge > 0 && <span className="ml-auto rounded-full bg-accent-500 px-2 py-0.5 text-[11px] font-black text-blue-950">{badge}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => { setProfileAgentId(sessionAgentId); setActiveTab('perfil'); setShowForm(false); setShowBlogForm(false); setSideOpen(false); }}
          className="w-full text-left p-5 border-t border-gray-100 bg-gray-50/60 hover:bg-gray-100 transition-colors dark:bg-gray-950/50 dark:border-gray-800 dark:hover:bg-gray-800/60"
          title="Editar mi perfil"
        >
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              {me?.photo
                ? <img src={me.photo} alt={me.name} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-md dark:ring-gray-800" />
                : <span className="w-12 h-12 rounded-2xl grid place-items-center bg-blue-900 text-white font-black dark:bg-accent-500 dark:text-blue-950">{initials(me?.name || '')}</span>}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full dark:border-gray-900"></div>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate dark:text-white">{me?.name}</p>
              <p className="text-xs text-gray-500 font-medium truncate dark:text-gray-400">{me?.role}</p>
            </div>
          </div>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden bg-gray-50/50 dark:bg-gray-950/50">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-4 md:px-10 py-4 md:py-6 flex items-center justify-between gap-3 sticky top-0 z-10 dark:bg-gray-900 dark:border-gray-800">
          <button onClick={() => setSideOpen(true)} aria-label="Abrir menú" className="lg:hidden w-11 h-11 shrink-0 grid place-items-center rounded-xl border border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300">
            <Menu className="w-5 h-5" />
          </button>
          <div className="relative max-w-md w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Buscar propiedades, clientes o consultas..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all text-sm outline-none dark:bg-gray-950"
            />
          </div>

          <div className="flex items-center space-x-6">
            <button className="relative p-2 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors dark:text-gray-400 dark:hover:bg-gray-800">
              <Bell className="w-6 h-6" />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-accent-600 border-2 border-white rounded-full"></span>
            </button>
            <div className="h-8 w-px bg-gray-100 dark:bg-gray-800"></div>
            {!showForm && !showBlogForm && (isPropertyTab(activeTab) || activeTab === 'blogManager') && (
              activeTab === 'blogManager' ? (
                <button 
                  onClick={() => {
                    setEditingBlogPost(null);
                    setNewBlogPost({
                      title: '',
                      excerpt: '',
                      content: '',
                      author: currentAgent?.name || BRAND.name,
                      category: 'Tendencias',
                      imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
                      date: new Date().toISOString().split('T')[0]
                    });
                    setShowBlogForm(true);
                  }}
                  className="bg-accent-600 text-blue-950 font-bold px-6 py-3 rounded-2xl shadow-xl shadow-accent-200 hover:bg-accent-700 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
                >
                  <PlusCircle className="w-5 h-5 font-black" />
                  <span>Crear Artículo</span>
                </button>
              ) : (
                <button 
                  onClick={() => { 
                    setEditingProperty(null);
                    setNewProperty({
                      title: '',
                      price: 0,
                      type: 'Apartment',
                      operation: activeTab === 'sales' ? 'Sale' : 'Rent',
                      location: '',
                      description: '',
                      beds: 0,
                      baths: 0,
                      sqft: 0,
                    });
                    setCoverImage(null);
                    setGalleryImages([]);
                    setSelectedFeatures([]);
                    setCustomFeaturesList([]);
                    setShowForm(true); 
                  }}
                  className="bg-accent-600 text-blue-950 font-bold px-6 py-3 rounded-2xl shadow-xl shadow-accent-200 hover:bg-accent-700 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
                >
                  <PlusCircle className="w-5 h-5 font-black" />
                  <span>Nueva Propiedad</span>
                </button>
              )
            )}
          </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="flex-grow overflow-y-auto p-4 md:p-10 custom-scrollbar">
          <AnimatePresence mode="wait">
            {showForm ? (
              <motion.div
                key="property-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden dark:bg-gray-900 dark:border-gray-800">
                  <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/30 dark:bg-gray-950/30 dark:border-gray-800">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-accent-600 text-blue-950 rounded-2xl shadow-lg shadow-accent-100">
                        <PlusCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight dark:text-white">
                          {editingProperty ? 'Editar Propiedad' : 'Añadir Nueva Propiedad'}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Completá los detalles del inmueble con precisión.</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => { setShowForm(false); setEditingProperty(null); }}
                      className="px-6 py-2 bg-white border border-gray-200 text-gray-500 font-bold rounded-xl hover:bg-gray-50 hover:text-blue-800 transition-all shadow-sm dark:bg-gray-900 dark:text-gray-400 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="p-12 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Título de la Propiedad</label>
                        <input 
                          type="text" 
                          placeholder="Ej: Penthouse Moderno en Puerto Madero" 
                          value={newProperty.title}
                          onChange={e => setNewProperty({...newProperty, title: e.target.value})}
                          className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none dark:bg-gray-950" 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Precio ({newProperty.operation === 'Sale' ? 'USD' : 'ARS'})</label>
                        <input 
                          type="number" 
                          placeholder={newProperty.operation === 'Sale' ? 'Precio en dólares' : 'Precio mensual en pesos'} 
                          value={newProperty.price || ''}
                          onChange={e => setNewProperty({...newProperty, price: Number(e.target.value)})}
                          className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none dark:bg-gray-950" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Tipo de Operación</label>
                        <div className="flex bg-gray-50 p-1.5 rounded-2xl dark:bg-gray-950">
                          {(['Sale', 'Rent'] as const).map(op => (
                            <button
                              key={op}
                              onClick={() => setNewProperty({...newProperty, operation: op})}
                              className={`flex-grow py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                                newProperty.operation === op ? 'bg-white text-blue-800 dark:text-accent-400 shadow-md' : 'text-gray-400 hover:text-gray-600'
                              }`}
                            >
                              {op === 'Sale' ? 'Venta' : 'Alquiler'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Tipo de Inmueble</label>
                        <select 
                          value={newProperty.type}
                          onChange={e => setNewProperty({...newProperty, type: e.target.value as any})}
                          className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none appearance-none dark:bg-gray-950"
                        >
                          <option value="Apartment">Departamento</option>
                          <option value="House">Casa</option>
                          <option value="Condo">Oficina / PH</option>
                          <option value="Land">Terreno</option>
                        </select>
                      </div>
                    </div>

                    <PublicationFields operation={newProperty.operation} value={extras} onChange={patchExtras} />

                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Ubicación</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                          type="text" 
                          placeholder="Ciudad, Barrio, Dirección..." 
                          value={newProperty.location}
                          onChange={e => setNewProperty({...newProperty, location: e.target.value})}
                          className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none dark:bg-gray-950" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Imagen de Portada</label>
                        <div className="flex items-center space-x-4">
                          <label className="w-full">
                            <div className="p-4 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-accent-200 transition-all dark:bg-gray-950 dark:border-gray-700 dark:hover:bg-gray-800">
                              <Camera className="w-5 h-5 text-gray-400 mr-3" />
                              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Subir foto de portada</span>
                            </div>
                            <input type="file" className="hidden" accept="image/*" onChange={handleCoverImageChange} />
                          </label>
                          {coverImage && (
                            <img src={coverImage} alt="Cover" className="w-20 h-20 rounded-2xl object-cover ring-2 ring-accent-50" />
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Galería de Imágenes</label>
                        <label className="w-full">
                          <div className="p-4 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-accent-200 transition-all dark:bg-gray-950 dark:border-gray-700 dark:hover:bg-gray-800">
                            <PlusCircle className="w-5 h-5 text-gray-400 mr-3" />
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Subir múltiples fotos</span>
                          </div>
                          <input type="file" className="hidden" multiple accept="image/*" onChange={handleGalleryImagesChange} />
                        </label>
                      </div>
                    </div>

                    {galleryImages.length > 0 && (
                      <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-3xl dark:bg-gray-950">
                        {galleryImages.map((img, i) => (
                          <div key={i} className="relative group">
                            <img src={img} alt={`Gallery ${i}`} className="w-16 h-16 rounded-xl object-cover shadow-sm" />
                            <button 
                              onClick={() => setGalleryImages(prev => prev.filter((_, idx) => idx !== i))}
                              className="absolute -top-2 -right-2 bg-accent-600 text-blue-950 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-6">
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Dormitorios</label>
                        <input 
                          type="number" 
                          value={newProperty.beds}
                          onChange={e => setNewProperty({...newProperty, beds: Number(e.target.value)})}
                          className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl text-center font-bold outline-none focus:bg-white focus:ring-2 focus:ring-accent-100 dark:bg-gray-950" 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Baños</label>
                        <input 
                          type="number" 
                          value={newProperty.baths}
                          onChange={e => setNewProperty({...newProperty, baths: Number(e.target.value)})}
                          className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl text-center font-bold outline-none focus:bg-white focus:ring-2 focus:ring-accent-100 dark:bg-gray-950" 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Metros ($m^2$)</label>
                        <input 
                          type="number" 
                          value={newProperty.sqft}
                          onChange={e => setNewProperty({...newProperty, sqft: Number(e.target.value)})}
                          className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl text-center font-bold outline-none focus:bg-white focus:ring-2 focus:ring-accent-100 dark:bg-gray-950" 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-1">Características y Amenities</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                        {predefinedFeatures.map((feature) => (
                          <label key={feature} className="flex items-center space-x-3 cursor-pointer group">
                            <div 
                              onClick={() => {
                                if (selectedFeatures.includes(feature)) {
                                  setSelectedFeatures(selectedFeatures.filter(f => f !== feature));
                                } else {
                                  setSelectedFeatures([...selectedFeatures, feature]);
                                }
                              }}
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                selectedFeatures.includes(feature) ? 'bg-accent-600 border-accent-600' : 'border-gray-200 group-hover:border-accent-200'
                              }`}
                            >
                              {selectedFeatures.includes(feature) && <CheckCircle2 className="w-4 h-4 text-blue-950" />}
                            </div>
                            <span className={`text-sm font-medium ${selectedFeatures.includes(feature) ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>{feature}</span>
                          </label>
                        ))}
                      </div>

                      <div className="flex space-x-3">
                        <input 
                          type="text" 
                          placeholder="Otra característica..." 
                          value={customFeature}
                          onChange={e => setCustomFeature(e.target.value)}
                          className="flex-grow p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 font-medium outline-none dark:bg-gray-950"
                        />
                        <button 
                          onClick={() => {
                            if (customFeature.trim()) {
                              setCustomFeaturesList([...customFeaturesList, customFeature.trim()]);
                              setCustomFeature('');
                            }
                          }}
                          className="p-4 bg-gray-100 text-gray-500 rounded-2xl hover:bg-accent-50 hover:text-blue-800 transition-all shadow-sm dark:bg-gray-800 dark:text-gray-400"
                        >
                          <PlusCircle className="w-6 h-6" />
                        </button>
                      </div>

                      {customFeaturesList.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {customFeaturesList.map((f, i) => (
                            <span key={i} className="bg-accent-50 text-blue-800 dark:text-accent-400 px-3 py-1.5 rounded-full text-xs font-bold flex items-center">
                              {f}
                              <button 
                                onClick={() => setCustomFeaturesList(customFeaturesList.filter((_, idx) => idx !== i))}
                                className="ml-2 hover:text-blue-800"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <TagsField value={extras.tags} onChange={tags => patchExtras({ tags })} />

                    <RequirementsField operation={newProperty.operation} value={extras.requirements} onChange={requirements => patchExtras({ requirements })} />

                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Descripción Detallada</label>
                      <textarea 
                        rows={6}
                        placeholder="Describí las mejores características del inmueble..." 
                        value={newProperty.description}
                        onChange={e => setNewProperty({...newProperty, description: e.target.value})}
                        className="w-full p-6 bg-gray-50 border border-transparent rounded-3xl focus:bg-white focus:ring-2 focus:ring-accent-100 transition-all font-medium outline-none resize-none dark:bg-gray-950"
                      />
                    </div>

                    <SeoPanel
                      basics={{ ...newProperty, features: [...selectedFeatures, ...customFeaturesList] }}
                      tags={extras.tags}
                      coverImage={coverImage}
                      galleryCount={galleryImages.length}
                      takenSlugs={takenSlugs}
                      value={extras}
                      onChange={patchExtras}
                    />

                    <div className="pt-6 border-t border-gray-50 dark:border-gray-800">
                      <button 
                        onClick={handleCreateProperty} 
                        className="w-full bg-accent-600 text-blue-950 font-black py-6 rounded-[2rem] shadow-2xl shadow-accent-200 hover:bg-accent-700 hover:-translate-y-1 transition-all uppercase tracking-widest text-lg"
                      >
                        {editingProperty ? 'Guardar Cambios' : 'Publicar Propiedad'}
                      </button>
                      <button 
                        onClick={() => { setShowForm(false); setEditingProperty(null); }}
                        className="w-full mt-4 text-gray-400 font-bold hover:text-gray-900 transition-colors dark:hover:text-white"
                      >
                        Descartar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="main-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                {activeTab === 'perfil' ? (
                  <div>
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight dark:text-white">
                          {profileAgentId === sessionAgentId ? 'Mi perfil' : 'Perfil del agente'}
                        </h2>
                        <p className="mt-1 text-gray-500 dark:text-gray-400">Foto, puesto, contacto y redes que ven los clientes en la ficha de cada propiedad.</p>
                      </div>
                      <label className="flex flex-col gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300">
                        Editar el perfil de
                        <select
                          value={profileAgentId}
                          onChange={e => setProfileAgentId(e.target.value)}
                          className="min-h-[42px] min-w-[240px] px-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100"
                        >
                          {agentProfiles.map(a => <option key={a.id} value={a.id}>{a.name}{a.id === sessionAgentId ? ' (vos)' : ''}</option>)}
                        </select>
                      </label>
                    </div>
                    <AgentProfileEditor key={profileAgentId} agentId={profileAgentId} isOwnProfile={profileAgentId === sessionAgentId} />
                  </div>
                ) : isCrmTab(activeTab) ? (
                  <CrmSection
                    view={activeTab}
                    properties={activeProperties}
                    query={searchQuery}
                    onNavigate={(t) => setActiveTab(t as Tab)}
                    onNewProperty={() => { setActiveTab('sales'); startNewProperty('Sale'); }}
                    onEditAgent={(id) => { setProfileAgentId(id); setActiveTab('perfil'); }}
                  />
                ) : activeTab === 'analytics' ? (
                  <DashboardAnalytics />
                ) : activeTab !== 'blogManager' ? (
                  <div className="space-y-8 animate-fade-in animate-duration-300">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight dark:text-white">
                          {activeTab === 'sales' ? 'Propiedades en Venta' : 
                           activeTab === 'availableRentals' ? 'Alquileres sin Alquilar (Disponibles)' : 
                           'Propiedades Alquiladas'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">
                          {activeTab === 'sales' ? 'Gestioná tus inmuebles disponibles para la compra y venta.' : 
                           activeTab === 'availableRentals' ? 'Administrá tus alquileres actualmente desocupados y listos para habitar.' : 
                           'Monitoreá los contratos y estados de viviendas que ya se encuentran alquiladas.'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={() => startNewProperty(activeTab === 'sales' ? 'Sale' : 'Rent')}
                          className="flex items-center space-x-2 bg-accent-600 p-3 px-5 rounded-2xl text-sm font-bold text-blue-950 shadow-xl shadow-accent-200/50 hover:bg-accent-700 hover:-translate-y-0.5 transition-all"
                        >
                          <PlusCircle className="w-4 h-4" />
                          <span>Nueva Propiedad</span>
                        </button>
                      </div>
                    </div>

                    {/* Property Table / List */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden dark:bg-gray-900 dark:border-gray-800">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest px-8 dark:bg-gray-950/50 dark:border-gray-800">
                              <th className="py-6 px-10">Propiedad</th>
                              <th className="py-6 px-4">Tipo</th>
                              <th className="py-6 px-4">Precio</th>
                              <th className="py-6 px-4">Estado</th>
                              <th className="py-6 px-10 text-right">Acciones</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {activeProperties
                              .filter(p => {
                                const qq = searchQuery.trim().toLowerCase();
                                if (qq && !`${p.title} ${p.location} ${propertyCode(p.id, activeProperties)}`.toLowerCase().includes(qq)) return false;
                                if (activeTab === 'sales') return p.operation === 'Sale';
                                if (activeTab === 'availableRentals') return p.operation === 'Rent' && p.status === 'available';
                                if (activeTab === 'rentedProperties') return p.operation === 'Rent' && p.status === 'rented';
                                return false;
                              })
                              .map((p) => (
                              <tr key={p.id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="py-6 px-10">
                                  <div className="flex items-center space-x-4">
                                    <img src={p.imageUrl} alt="" className="w-16 h-16 rounded-2xl object-cover shadow-sm ring-2 ring-white" />
                                    <div>
                                      <p className="text-sm font-bold text-gray-900 group-hover:text-blue-800 transition-colors dark:text-white">{p.title}</p>
                                      <p className="text-xs text-gray-500 mt-1 flex items-center dark:text-gray-400">
                                        <MapPin className="w-3 h-3 mr-1" /> {p.location}
                                      </p>
                                      <p className="text-[11px] text-gray-500 mt-1 dark:text-gray-400">
                                        <b className="text-gray-700 dark:text-gray-200">{propertyCode(p.id, activeProperties)}</b> · {propStats.views(p.id)} vistas · {propStats.leads(p.id)} consultas
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-6 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">{TYPE_LABEL[p.type] || p.type}</td>
                                <td className="py-6 px-4">
                                  <p className="text-sm font-black text-gray-900 whitespace-nowrap dark:text-white">{money(p.price, p.currency || 'ARS')}</p>
                                </td>
                                <td className="py-6 px-4">
                                  <select 
                                    value={p.status}
                                    onChange={(e) => handleUpdateStatus(p, e.target.value as any)}
                                    className={`text-[10px] font-bold px-3 py-1.5 rounded-full border-none focus:ring-2 focus:ring-accent-100 outline-none uppercase tracking-wider ${
                                      p.status === 'available' ? 'bg-green-100 text-green-700' : 
                                      p.status === 'sold' ? 'bg-accent-100 text-blue-800 dark:text-accent-400' : 'bg-blue-100 text-blue-700'
                                    }`}
                                  >
                                    <option value="available">Disponible</option>
                                    {p.operation === 'Sale'
                                      ? <option value="sold">Vendida</option>
                                      : <option value="rented">Alquilada</option>}
                                  </select>
                                  {p.published === false && (
                                    <span className="mt-1.5 flex w-fit items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                      <EyeOff className="w-3 h-3" /> Oculta en la web
                                    </span>
                                  )}
                                </td>
                                <td className="py-6 px-10 text-right">
                                  <div className="flex items-center justify-end space-x-2">
                                    <FeaturedStar propId={p.id} />
                                    <button
                                      onClick={() => handleTogglePublished(p)}
                                      className={`p-2 rounded-xl transition-all ${p.published === false ? 'text-amber-700 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}
                                      title={p.published === false ? 'Oculta: mostrar en la web' : 'Visible: ocultar de la web'}
                                      aria-label={p.published === false ? 'Mostrar en la web' : 'Ocultar de la web'}
                                    >
                                      {p.published === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                    <button 
                                      onClick={() => handleEdit(p)}
                                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                      title="Editar"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    {p.operation === 'Rent' && (
                                      <button 
                                        onClick={() => handleAddContract(p)}
                                        className={`p-2 rounded-xl transition-all ${p.contract ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}`}
                                        title={p.contract ? "Ver Contrato" : "Agregar Contrato"}
                                      >
                                        <FileText className="w-4 h-4" />
                                      </button>
                                    )}
                                    <button 
                                      onClick={() => handleDelete(p.id)}
                                      className="p-2 text-gray-400 hover:text-blue-800 hover:bg-accent-50 rounded-xl transition-all"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 animate-fade-in animate-duration-300">
                    {/* Blog Content Switch Manager */}
                    {showBlogForm ? (
                      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden max-w-4xl mx-auto text-left dark:bg-gray-900 dark:border-gray-800">
                        <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/30 dark:bg-gray-950/30 dark:border-gray-800">
                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-accent-600 text-blue-950 rounded-2xl shadow-lg shadow-accent-100">
                              <BookOpen className="w-6 h-6" />
                            </div>
                            <div>
                              <h2 className="text-2xl font-black text-gray-900 tracking-tight dark:text-white">
                                {editingBlogPost ? 'Editar Artículo' : 'Crear Nuevo Artículo'}
                              </h2>
                              <p className="text-sm text-gray-500 dark:text-gray-400">Editor de texto profesional exclusivo para el blog de {BRAND.name}.</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => { setShowBlogForm(false); setEditingBlogPost(null); }}
                            className="px-6 py-2 bg-white border border-gray-200 text-gray-500 font-bold rounded-xl hover:bg-gray-50 hover:text-blue-800 transition-all shadow-sm text-sm dark:bg-gray-900 dark:text-gray-400 dark:border-gray-700 dark:hover:bg-gray-800"
                          >
                            Cancelar
                          </button>
                        </div>

                        <div className="p-10 space-y-8">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Título del Artículo</label>
                              <input 
                                type="text" 
                                placeholder="Ej: 5 Consejos para Decorar tu Living" 
                                value={newBlogPost.title}
                                onChange={e => setNewBlogPost({...newBlogPost, title: e.target.value})}
                                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none dark:bg-gray-950" 
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Categoría</label>
                              <select 
                                value={newBlogPost.category}
                                onChange={e => setNewBlogPost({...newBlogPost, category: e.target.value})}
                                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none appearance-none font-bold dark:bg-gray-950"
                              >
                                <option value="Tendencias">Tendencias</option>
                                <option value="Guía">Guía Práctica</option>
                                <option value="Inversión">Inversión y Finanzas</option>
                                <option value="Decoración">Decoración y Hogar</option>
                                <option value="Legal">Legales e Impuestos</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Imagen Destacada (URL)</label>
                              <input 
                                type="text" 
                                placeholder="URL de la imagen destacada..." 
                                value={newBlogPost.imageUrl}
                                onChange={e => setNewBlogPost({...newBlogPost, imageUrl: e.target.value})}
                                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 focus:border-accent-200 transition-all font-medium outline-none dark:bg-gray-950" 
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Subir Imagen Destacada (Archivo local)</label>
                              <label className="w-full block">
                                <div className="p-4 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-accent-200 transition-all dark:bg-gray-950 dark:border-gray-700 dark:hover:bg-gray-800">
                                  <Camera className="w-5 h-5 text-gray-400 mr-3" />
                                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Subir foto de archivo</span>
                                </div>
                                <input 
                                  type="file" 
                                  className="hidden" 
                                  accept="image/*" 
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        setNewBlogPost(prev => ({ ...prev, imageUrl: reader.result as string }));
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }} 
                                />
                              </label>
                            </div>
                          </div>

                          {newBlogPost.imageUrl && (
                            <div className="p-4 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 dark:bg-gray-950 dark:border-gray-800">
                              <img src={newBlogPost.imageUrl} alt="Destacada" className="h-40 max-w-full rounded-xl object-cover shadow-sm" />
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Autor</label>
                              <input 
                                type="text" 
                                value={newBlogPost.author}
                                onChange={e => setNewBlogPost({...newBlogPost, author: e.target.value})}
                                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 font-medium outline-none dark:bg-gray-950" 
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Fecha</label>
                              <input 
                                type="date" 
                                value={newBlogPost.date}
                                onChange={e => setNewBlogPost({...newBlogPost, date: e.target.value})}
                                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 font-medium outline-none font-bold dark:bg-gray-950" 
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Resumen / Copete</label>
                            <textarea 
                              rows={3}
                              placeholder="Escribí un resumen breve para tentar el interés de los lectores..." 
                              value={newBlogPost.excerpt}
                              onChange={e => setNewBlogPost({...newBlogPost, excerpt: e.target.value})}
                              className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 transition-all font-medium outline-none resize-none dark:bg-gray-950"
                            />
                          </div>

                          {/* TEXT EDITOR CONTAINER */}
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Cuerpo del Artículo</label>
                              <div className="flex bg-gray-100 p-1 rounded-xl dark:bg-gray-800">
                                <button 
                                  type="button"
                                  onClick={() => setEditorActiveTab('editor')}
                                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${editorActiveTab === 'editor' ? 'bg-white text-blue-800 dark:text-accent-400 shadow-sm' : 'text-gray-400'}`}
                                >
                                  Editor
                                </button>
                                <button 
                                  type="button"
                                  onClick={() => setEditorActiveTab('preview')}
                                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${editorActiveTab === 'preview' ? 'bg-white text-blue-800 dark:text-accent-400 shadow-sm' : 'text-gray-400'}`}
                                >
                                  Vista de Lectura
                                </button>
                              </div>
                            </div>

                            {editorActiveTab === 'editor' ? (
                              <div className="border border-gray-200 rounded-3xl overflow-hidden focus-within:ring-2 focus-within:ring-accent-100 focus-within:border-accent-200 dark:border-gray-700">
                                {/* Markdown toolbar helper */}
                                <div className="bg-gray-50 p-3 border-b border-gray-100 flex items-center space-x-2 flex-wrap dark:bg-gray-950 dark:border-gray-800">
                                  <button
                                    type="button"
                                    onClick={() => insertMarkdownText('bold')}
                                    className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
                                    title="Negrita"
                                  >
                                    <Bold className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => insertMarkdownText('italic')}
                                    className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
                                    title="Cursiva"
                                  >
                                    <Italic className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => insertMarkdownText('heading')}
                                    className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
                                    title="Título (H3)"
                                  >
                                    <Heading className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => insertMarkdownText('quote')}
                                    className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
                                    title="Cita destacada"
                                  >
                                    <Quote className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => insertMarkdownText('list')}
                                    className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
                                    title="Lista"
                                  >
                                    <ListIcon className="w-4 h-4" />
                                  </button>
                                  <span className="text-[10px] text-gray-400 ml-auto mr-2 font-mono">Formato Markdown Soportado</span>
                                </div>
                                <textarea
                                  id="blog-content-editor"
                                  rows={14}
                                  placeholder="Escribí aquí el cuerpo del artículo utilizando los botones o código Markdown estándar..."
                                  value={newBlogPost.content}
                                  onChange={e => setNewBlogPost({...newBlogPost, content: e.target.value})}
                                  className="w-full p-6 text-gray-700 outline-none resize-none font-sans leading-relaxed bg-white/50 dark:bg-gray-900/50 dark:text-gray-200"
                                />
                              </div>
                            ) : (
                              <div className="border border-gray-100 rounded-3xl p-8 bg-gray-50/30 min-h-[350px] max-h-[500px] overflow-y-auto font-sans text-left prose max-w-none dark:bg-gray-950/30 dark:border-gray-800">
                                <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight dark:text-white">{newBlogPost.title || 'Título provisorio'}</h1>
                                <div className="flex items-center space-x-4 text-xs text-gray-400 mb-6 font-bold">
                                  <span>Por {newBlogPost.author || BRAND.name}</span>
                                  <span>•</span>
                                  <span>{newBlogPost.date || 'Hoy'}</span>
                                  <span>•</span>
                                  <span className="bg-accent-50 text-blue-800 dark:text-accent-400 font-bold px-2 py-0.5 rounded-full uppercase text-[10px]">{newBlogPost.category}</span>
                                </div>
                                <p className="text-lg text-gray-500 font-medium italic border-l-4 border-accent-500 pl-4 py-1.5 mb-8 bg-white shadow-sm rounded-r-lg leading-relaxed dark:bg-gray-900 dark:text-gray-400">{newBlogPost.excerpt || 'Copete resumido...'}</p>
                                <div className="divider h-px bg-gray-100 my-6 dark:bg-gray-800"></div>
                                <div className="markdown-preview leading-relaxed space-y-4">
                                  {parseMarkdown(newBlogPost.content)}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-6 border-t border-gray-50 flex items-center space-x-4 dark:border-gray-800">
                            <button 
                              type="button"
                              onClick={handleSaveBlogPost} 
                              className="flex-grow bg-accent-600 text-blue-950 font-black py-4 rounded-2xl shadow-xl shadow-accent-200 hover:bg-accent-700 transition-all uppercase tracking-widest text-sm"
                            >
                              {editingBlogPost ? 'Actualizar y Publicar' : 'Publicar Artículo'}
                            </button>
                            <button 
                              type="button"
                              onClick={() => { setShowBlogForm(false); setEditingBlogPost(null); }}
                              className="px-8 py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-gray-200 transition-colors uppercase tracking-widest text-sm dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Header & Listing controls */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="text-left">
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight dark:text-white">Portal de Blog Inmobiliario</h2>
                            <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">Crea, edita, previsualizá y eliminá artículos informativos en el sitio público.</p>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                              <input 
                                type="text"
                                placeholder="Buscar artículos..."
                                value={blogSearchQuery}
                                onChange={e => setBlogSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-accent-100 outline-none w-64 transition-all dark:bg-gray-900 dark:border-gray-700"
                              />
                            </div>
                            <button 
                              onClick={() => {
                                setEditingBlogPost(null);
                                setNewBlogPost({
                                  title: '',
                                  excerpt: '',
                                  content: '',
                                  author: currentAgent?.name || BRAND.name,
                                  category: 'Tendencias',
                                  imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
                                  date: new Date().toISOString().split('T')[0]
                                });
                                setEditorActiveTab('editor');
                                setShowBlogForm(true);
                              }}
                              className="flex items-center space-x-2 bg-accent-600 p-3 px-5 rounded-2xl text-sm font-bold text-blue-950 shadow-xl shadow-accent-200/50 hover:bg-accent-700 hover:-translate-y-0.5 transition-all"
                            >
                              <PlusCircle className="w-4 h-4" />
                              <span>Crear Artículo</span>
                            </button>
                          </div>
                        </div>

                        {/* Blog posts Grid lists */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                          {blogPosts
                            .filter(p => !blogSearchQuery || p.title.toLowerCase().includes(blogSearchQuery.toLowerCase()) || p.category.toLowerCase().includes(blogSearchQuery.toLowerCase()))
                            .map((post) => (
                            <div key={post.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-xl hover:border-accent-100/50 transition-all duration-300 group dark:bg-gray-900 dark:border-gray-800">
                              <div className="h-44 overflow-hidden relative">
                                <img src={post.imageUrl || 'https://via.placeholder.com/800x400'} alt={post.title} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute top-4 left-4">
                                  <span className="bg-white/95 backdrop-blur-md text-blue-800 dark:text-accent-400 text-[10px] font-black px-3 py-1.5 rounded-full uppercase shadow-sm tracking-widest dark:bg-gray-900/95">
                                    {post.category || 'Tendencias'}
                                  </span>
                                </div>
                              </div>
                              <div className="p-6 flex-grow flex flex-col justify-between space-y-4 text-left">
                                <div className="space-y-2">
                                  <div className="flex items-center text-gray-400 text-[10px] uppercase font-black tracking-widest space-x-4">
                                    <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1" /> {post.date}</span>
                                    <span>•</span>
                                    <span className="flex items-center"><User className="w-3.5 h-3.5 mr-1" /> {post.author}</span>
                                  </div>
                                  <h3 className="text-lg font-black text-gray-900 group-hover:text-blue-800 transition-colors duration-300 line-clamp-2 leading-tight dark:text-white">
                                    {post.title}
                                  </h3>
                                  <p className="text-gray-500 text-xs line-clamp-3 leading-relaxed dark:text-gray-400">
                                    {post.excerpt}
                                  </p>
                                </div>

                                <div className="pt-4 border-t border-gray-50 flex items-center justify-between dark:border-gray-800">
                                  <button 
                                    onClick={() => setBlogPreviewPost(post)}
                                    className="text-blue-800 dark:text-accent-400 font-bold text-xs flex items-center hover:translate-x-1 transition-transform"
                                  >
                                    Vista previa <ArrowRight className="w-4 h-4 ml-1" />
                                  </button>
                                  <div className="flex items-center space-x-1">
                                    <button 
                                      onClick={() => handleEditBlogPost(post)} 
                                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                      title="Editar"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteBlogPost(post.id)} 
                                      className="p-2 text-gray-400 hover:text-blue-800 hover:bg-accent-50 rounded-lg transition-colors"
                                      title="Borrar"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {blogPosts.length === 0 && (
                          <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 max-w-xl mx-auto space-y-4 dark:bg-gray-900 dark:border-gray-800">
                            <div className="w-16 h-16 bg-accent-50 text-blue-800 dark:text-accent-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                              <BookOpen className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">No hay artículos cargados</h3>
                            <p className="text-sm text-gray-500 leading-relaxed dark:text-gray-400">Publica artículos útiles para tus clientes para ganar autoridad y posicionamiento web.</p>
                            <button 
                              onClick={() => {
                                setEditingBlogPost(null);
                                setNewBlogPost({
                                  title: '',
                                  excerpt: '',
                                  content: '',
                                  author: currentAgent?.name || BRAND.name,
                                  category: 'Tendencias',
                                  imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
                                  date: new Date().toISOString().split('T')[0]
                                });
                                setShowBlogForm(true);
                              }}
                              className="bg-accent-600 text-blue-950 font-bold px-6 py-3 rounded-2xl text-sm"
                            >
                              Crear primer artículo
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Blog Article Preview Modal */}
      <AnimatePresence>
        {blogPreviewPost && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 animate-fade-in">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBlogPreviewPost(null)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10 dark:bg-gray-900"
            >
              <button 
                onClick={() => setBlogPreviewPost(null)} 
                className="absolute top-6 right-6 z-25 bg-white/90 p-2.5 rounded-full text-gray-500 hover:text-blue-800 hover:scale-105 shadow-md flex items-center justify-center transition-all outline-none dark:bg-gray-900/90 dark:text-gray-400"
              >
                <X className="w-5 h-5 font-black" />
              </button>

              <div className="h-64 relative flex-shrink-0 text-left">
                <img src={blogPreviewPost.imageUrl} alt={blogPreviewPost.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"></div>
                <div className="absolute bottom-6 left-8 text-white pr-6">
                  <span className="bg-accent-650 text-blue-950 text-[10px] font-black px-3 py-1 bg-accent-600 rounded-full uppercase shadow-sm tracking-widest mb-3 inline-block">
                    {blogPreviewPost.category}
                  </span>
                  <h4 className="text-xl md:text-2xl lg:text-3xl font-black text-white leading-tight tracking-tight pr-6">
                    {blogPreviewPost.title}
                  </h4>
                </div>
              </div>

              <div className="p-8 md:p-10 overflow-y-auto space-y-6 flex-grow text-left custom-scrollbar">
                <div className="flex items-center text-xs text-gray-400 font-extrabold uppercase space-x-6">
                  <span className="flex items-center"><User className="w-4 h-4 mr-1.5 text-blue-800 dark:text-accent-400" /> Por {blogPreviewPost.author}</span>
                  <span>•</span>
                  <span className="flex items-center"><Calendar className="w-4 h-4 mr-1.5 text-blue-800 dark:text-accent-400" /> {blogPreviewPost.date}</span>
                </div>
                
                <p className="text-base md:text-lg text-gray-650 italic font-medium leading-relaxed border-l-4 border-accent-500 pl-4 py-1.5 bg-accent-50/30 rounded-r-xl">
                  {blogPreviewPost.excerpt}
                </p>

                <div className="h-px bg-gray-100 my-4 dark:bg-gray-800" />

                <div className="prose text-gray-700 leading-relaxed font-sans space-y-4 markdown-body dark:text-gray-200">
                  {parseMarkdown(blogPreviewPost.content)}
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end flex-shrink-0 dark:bg-gray-950 dark:border-gray-800">
                <button 
                  onClick={() => setBlogPreviewPost(null)}
                  className="bg-gray-900 hover:bg-black text-white font-black py-3.5 px-8 rounded-2xl transition-colors uppercase tracking-widest text-xs"
                >
                  Cerrar Vista Previa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contract Modal */}
      <AnimatePresence>
        {showContractModal && contractProperty && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowContractModal(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl p-10 overflow-hidden dark:bg-gray-900"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-accent-50 text-blue-800 dark:text-accent-400 rounded-xl">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Gestión de Contrato</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{contractProperty.title}</p>
                  </div>
                </div>
                <button onClick={() => setShowContractModal(false)} className="text-gray-400 hover:text-blue-800">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Fecha de Inicio</label>
                  <input 
                    type="date" 
                    value={contractForm.startDate}
                    onChange={e => setContractForm({...contractForm, startDate: e.target.value})}
                    className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 outline-none font-bold dark:bg-gray-950"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Fecha de Finalización</label>
                  <input 
                    type="date" 
                    value={contractForm.endDate}
                    onChange={e => setContractForm({...contractForm, endDate: e.target.value})}
                    className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-accent-100 outline-none font-bold dark:bg-gray-950"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Aumento cada (meses)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[3, 4, 6, 12].map(m => (
                      <button
                        key={m}
                        onClick={() => setContractForm({...contractForm, increaseIntervalMonths: m})}
                        className={`py-3 rounded-xl text-xs font-black transition-all ${
                          contractForm.increaseIntervalMonths === m ? 'bg-accent-600 text-blue-950 shadow-lg' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex space-x-4">
                  <button 
                    onClick={handleSaveContract}
                    className="flex-grow bg-accent-600 text-blue-950 font-black py-4 rounded-2xl shadow-xl shadow-accent-200 hover:bg-accent-700 transition-all uppercase tracking-widest"
                  >
                    Guardar Contrato
                  </button>
                  {contractProperty.contract && (
                    <button 
                      onClick={async () => {
                        const success = await updateProperty(contractProperty.id, { contract: undefined });
                        if (success) {
                          const updated = activeProperties.map(p => p.id === contractProperty.id ? { ...p, contract: undefined } : p);
                          setActiveProperties(updated);
                          setShowContractModal(false);
                        }
                      }}
                      className="p-4 bg-gray-100 text-gray-400 hover:text-blue-800 rounded-2xl transition-colors dark:bg-gray-800"
                      title="Eliminar Contrato"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
