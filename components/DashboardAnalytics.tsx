import React from 'react';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  LineChart,
  Line
} from 'recharts';
import { 
  Building, 
  Home, 
  Briefcase, 
  Map, 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  MessageSquare,
  ArrowUpRight,
  Filter,
  Calendar
} from 'lucide-react';
import { motion } from 'motion/react';
import { useDarkMode } from './DarkModeContext';
import { BRAND } from '../config/brand';

// Monthly consultations per property type
const monthlyData = [
  { name: 'Ene', 'Departamento': 34, 'Casa': 22, 'Oficina': 12, 'Terreno': 8, total: 76 },
  { name: 'Feb', 'Departamento': 42, 'Casa': 28, 'Oficina': 15, 'Terreno': 10, total: 95 },
  { name: 'Mar', 'Departamento': 58, 'Casa': 35, 'Oficina': 18, 'Terreno': 14, total: 125 },
  { name: 'Abr', 'Departamento': 65, 'Casa': 44, 'Oficina': 22, 'Terreno': 18, total: 149 },
  { name: 'May', 'Departamento': 84, 'Casa': 56, 'Oficina': 28, 'Terreno': 22, total: 190 },
  { name: 'Jun', 'Departamento': 98, 'Casa': 72, 'Oficina': 34, 'Terreno': 27, total: 231 },
];

// Distribution of consultations by type
const propertyTypeData = [
  { name: 'Departamentos', value: 381, color: '#3B82F6', icon: Building }, // blue-500
  { name: 'Casas', value: 257, color: '#00C8E3', icon: Home },        // accent-600
  { name: 'Oficinas', value: 129, color: '#10B981', icon: Briefcase },   // emerald-500
  { name: 'Terrenos', value: 99, color: '#F59E0B', icon: Map },       // amber-500
];

const COLORS = ['#3B82F6', '#00C8E3', '#10B981', '#F59E0B'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-800 text-white p-4 rounded-2xl shadow-xl text-xs font-sans">
        <p className="font-extrabold mb-2 text-gray-300">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
              <p>
                <span className="text-gray-400 font-medium">{entry.name}:</span>{' '}
                <span className="font-bold text-gray-100">{entry.value} consultas</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const DashboardAnalytics: React.FC = () => {
  const { isDarkMode } = useDarkMode();
  const totalConsultations = propertyTypeData.reduce((acc, curr) => acc + curr.value, 0);

  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <motion.div 
      className="space-y-10"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Welcome Banner / Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            Análisis de Consultas e Interacciones
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Monitoreá el interés de los clientes, las tendencias mensuales y la demanda por tipo de inmueble.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white dark:bg-gray-900 p-2.5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <Calendar className="w-4 h-4 text-blue-800 dark:text-accent-400 ml-2" />
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider pr-2">Últimos 6 meses</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" variants={containerVariants}>
        {[
          {
            title: 'Consultas Totales',
            value: totalConsultations,
            footer: '+32% vs mes anterior',
            icon: MessageSquare,
            bg: 'bg-accent-50 dark:bg-accent-950/45 text-blue-800 dark:text-accent-400 shadow-accent-100/30'
          },
          {
            title: 'Promedio Mensual',
            value: Math.round(totalConsultations / 6),
            footer: 'Alta demanda en Junio',
            icon: TrendingUp,
            bg: 'bg-blue-50 dark:bg-blue-950/45 text-blue-600 dark:text-blue-400 shadow-blue-100/30'
          },
          {
            title: 'Tasa de Respuesta',
            value: '98.6%',
            footer: 'Tiempo medio: 12 min',
            icon: CheckCircle2,
            bg: 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-600 dark:text-emerald-400 shadow-emerald-100/30'
          },
          {
            title: 'Clientes Nuevos',
            value: '342',
            footer: '84% referidos online',
            icon: Users,
            bg: 'bg-amber-50 dark:bg-amber-950/45 text-amber-600 dark:text-amber-400 shadow-amber-100/30'
          }
        ].map((kpi, idx) => (
          <motion.div 
            key={idx} 
            variants={itemVariants}
            className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm dark:shadow-none flex items-start justify-between relative overflow-hidden group hover:shadow-md dark:hover:bg-gray-850 transition-all duration-350"
          >
            <div className="space-y-4">
              <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest block">{kpi.title}</span>
              <p className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{kpi.value}</p>
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-405 font-bold gap-1 mt-2">
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center"><ArrowUpRight className="w-3.5 h-3.5" /></span>
                <span>{kpi.footer}</span>
              </div>
            </div>
            
            <div className={`p-4 rounded-2xl ${kpi.bg} shadow-lg dark:shadow-none flex items-center justify-center transition-transform group-hover:scale-105`}>
              <kpi.icon className="w-6 h-6" />
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Monthly Consultation Trend - 2 cols on large screen */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm dark:shadow-none flex flex-col h-[500px]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">Tendencia de Consultas Mensuales</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Segmentado por tipo de propiedad de Enero a Junio</p>
            </div>
            
            {/* Visual legend items inline */}
            <div className="flex flex-wrap gap-3.5 text-[10px] uppercase font-black tracking-wider text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-500 rounded-lg"></span> Deptos</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-accent-500 rounded-lg"></span> Casas</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-emerald-500 rounded-lg"></span> Oficinas</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-amber-500 rounded-lg"></span> Terrenos</span>
            </div>
          </div>

          <div className="flex-1 min-h-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart
                data={monthlyData}
                margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1e293b" : "#F3F4F6"} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDarkMode ? '#64748b' : '#9CA3AF', fontSize: 11, fontWeight: '700' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDarkMode ? '#64748b' : '#9CA3AF', fontSize: 11, fontWeight: '700' }} 
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: isDarkMode ? '#1e293b' : '#F9FAFB' }} />
                <Bar dataKey="Departamento" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Departamento" />
                <Bar dataKey="Casa" fill="#00C8E3" radius={[4, 4, 0, 0]} name="Casa" />
                <Bar dataKey="Oficina" fill="#10B981" radius={[4, 4, 0, 0]} name="Oficina" />
                <Bar dataKey="Terreno" fill="#F59E0B" radius={[4, 4, 0, 0]} name="Terreno" />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Property Type Allocation Pie Chart */}
        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm dark:shadow-none flex flex-col h-[500px]"
        >
          <div>
            <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">Interés por Tipo de Inmueble</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Distribución de consultas acumuladas totales</p>
          </div>

          <div className="flex-1 min-h-0 w-full flex items-center justify-center relative my-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0];
                      return (
                        <div className="bg-gray-900 text-white p-3 rounded-xl border border-gray-800 text-xs shadow-xl font-bold font-sans">
                          {data.name}: {data.value} consultas ({((data.value as number) / totalConsultations * 100).toFixed(1)}%)
                        </div>
                      );
                    }
                    return null;
                  }} 
                />
                <Pie
                  data={propertyTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={105}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {propertyTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            {/* Inside Donut total label */}
            <div className="absolute text-center">
              <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Inmuebles</span>
              <p className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mt-0.5">{totalConsultations}</p>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block transition-all">Interacciones</span>
            </div>
          </div>

          {/* Custom Legends list */}
          <div className="space-y-3.5">
            {propertyTypeData.map((item, idx) => {
              const IconComponent = item.icon;
              const percentage = ((item.value / totalConsultations) * 100).toFixed(1);
              return (
                <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl text-white" style={{ backgroundColor: item.color }}>
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">{item.name}</span>
                      <span className="block text-[10px] text-gray-400 dark:text-gray-555 font-bold">{item.value} consultas recibidas</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-gray-800 dark:text-gray-200">{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Grid of extra details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Consultation Line chart showing cumulative interaction curve */}
        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm dark:shadow-none flex flex-col h-[400px]"
        >
          <div className="mb-4">
            <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">Crecimiento Acumulado de Consultas</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Indicador de penetración de marca {BRAND.name}</p>
          </div>
          
          <div className="flex-1 min-h-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyData}
                margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#1e293b" : "#F1F5F9"} vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDarkMode ? '#64748b' : '#9CA3AF', fontSize: 11, fontWeight: '700' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDarkMode ? '#64748b' : '#9CA3AF', fontSize: 11, fontWeight: '700' }} 
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-gray-900 text-white p-3 rounded-xl border border-gray-800 text-xs shadow-xl font-bold font-sans">
                          {payload[0].payload.name}: {payload[0].value} consultas acumuladas
                        </div>
                      );
                    }
                    return null;
                  }} 
                />
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00C8E3" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00C8E3" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#00C8E3" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Insight Card Column */}
        <motion.div 
          variants={itemVariants}
          className="bg-accent-950/95 text-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between h-[400px]"
        >
          {/* Subtle logo background */}
          <div className="absolute right-0 bottom-0 text-[18rem] font-black text-blue-900/10 pointer-events-none select-none select-none">
            R
          </div>

          <div className="space-y-6">
            <div className="bg-accent-650/40 p-3 rounded-2xl w-fit border border-accent-500/10 backdrop-blur-sm">
              <TrendingUp className="w-7 h-7 text-blue-800 dark:text-accent-400" />
            </div>
            <div className="space-y-3">
              <span className="text-[10px] font-black tracking-widest text-[#F9A8D4] uppercase block">Resumen de Desempeño</span>
              <h3 className="text-2xl font-black tracking-tight leading-tight">Las propiedades de tipo "Departamento" lideran las búsquedas de este mes</h3>
              <p className="text-xs text-blue-200 leading-relaxed max-w-md font-medium">
                Con un total de <span className="font-extrabold text-white">98 consultas registradas en Junio</span>, los departamentos representan el 44.8% del volumen total de interés. Te sugerimos enfocar tus campañas publicitarias y promociones de Instagram principalmente en este segmento durante las siguientes semanas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-10 border-t border-accent-900 border-dashed">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-blue-500 border border-accent-950 flex items-center justify-center font-bold text-xs">U1</div>
              <div className="w-8 h-8 rounded-full bg-accent-500 border border-accent-950 flex items-center justify-center font-bold text-xs">U2</div>
              <div className="w-8 h-8 rounded-full bg-[#10B981] border border-accent-950 flex items-center justify-center font-bold text-xs">U3</div>
            </div>
            <span className="text-xs font-bold text-blue-150">Y +99 posibles compradores interesados el día de hoy</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
