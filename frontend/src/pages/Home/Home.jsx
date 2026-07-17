import { Link } from 'react-router-dom';
import { Leaf, PackagePlus, MapPin, Truck, ArrowRight, TrendingDown, Users, Globe2, HeartHandshake, ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <div className="w-full bg-surface-50 min-h-screen relative overflow-x-hidden font-sans">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-[600px] h-[600px] rounded-full bg-emerald-100/40 blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 -ml-32 -mb-32 w-[500px] h-[500px] rounded-full bg-teal-100/30 blur-3xl pointer-events-none"></div>

      {/* Hero Section: The Real Problem */}
      <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto z-10">
        <div className="text-center max-w-4xl mx-auto animate-fade-in-up">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 font-medium text-sm">
            <Leaf className="w-4 h-4" />
            <span>Over 1/3 of all food produced globally goes to waste.</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-surface-900 tracking-tight leading-tight mb-8">
            Turning Surplus Food Into <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Hopeful Meals.</span>
          </h1>
          
          <p className="text-xl text-surface-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Zero Crumbs empowers restaurants and organizations to seamlessly route their perfectly good excess food directly to the local NGOs and people who need it most.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/donor/login" className="group w-full sm:w-auto px-8 py-4 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 hover:-translate-y-1">
              Donor Portal Login
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/user/login" className="w-full sm:w-auto px-8 py-4 bg-white text-surface-900 border border-surface-200 font-semibold rounded-xl hover:border-blue-400 hover:text-blue-700 transition-all shadow-sm">
              Receiver / Logistics Portal
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="relative py-24 bg-white border-y border-surface-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-surface-900 mb-4">How Zero Crumbs Works</h2>
            <p className="text-surface-600 max-w-2xl mx-auto">Three simple steps to bridge the gap between waste and hunger. Fast, seamless, and completely tracked.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-emerald-100">
                <PackagePlus className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-surface-900 mb-3">1. List Surplus</h3>
              <p className="text-surface-600 leading-relaxed">Restaurants and events securely list their fresh, untouched excess food in seconds using our intuitive dashboard.</p>
            </div>
            {/* Step 2 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600 mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-teal-100">
                <MapPin className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-surface-900 mb-3">2. Smart Match</h3>
              <p className="text-surface-600 leading-relaxed">Our system uses live geospatial routing to instantly notify the nearest verified NGO looking for that exact food profile.</p>
            </div>
            {/* Step 3 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-emerald-100">
                <Truck className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-surface-900 mb-3">3. Rescue & Deliver</h3>
              <p className="text-surface-600 leading-relaxed">The NGO accepts, and our fleet of volunteer transporters picks up and delivers the hot meals directly to the hungry.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Climate & Social Impact Section */}
      <section className="relative py-24 bg-surface-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500 via-surface-900 to-surface-900"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Quantifiable Climate Impact</h2>
              <p className="text-surface-300 text-lg mb-8 leading-relaxed">
                By rerouting food away from landfills, we prevent tons of severe methane emissions. Zero Crumbs tracks every meal saved, providing your organization with real-time ESG metrics and a greener footprint.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <TrendingDown className="w-8 h-8 text-emerald-400" />
                  <div>
                    <div className="text-2xl font-bold text-emerald-400">1.2M</div>
                    <div className="text-sm text-surface-300">Lbs CO2 Prevented</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <Globe2 className="w-8 h-8 text-teal-400" />
                  <div>
                    <div className="text-2xl font-bold text-teal-400">45M</div>
                    <div className="text-sm text-surface-300">Gallons Water Saved</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10 col-span-2">
                  <Users className="w-8 h-8 text-white" />
                  <div>
                    <div className="text-2xl font-bold text-white">850,000+</div>
                    <div className="text-sm text-surface-300">Nutritious Meals Delivered</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 w-full bg-emerald-900/30 p-8 rounded-2xl border border-emerald-500/20 shadow-2xl backdrop-blur-sm text-center">
              <h3 className="text-2xl font-bold mb-4">Ready to be the change?</h3>
              <p className="text-surface-300 mb-8">Whether you have excess food, need food, or want to transport it—your action saves the planet.</p>
              <Link to="/user/register" className="inline-flex w-full sm:w-auto px-8 py-4 bg-emerald-500 text-surface-900 font-bold rounded-xl hover:bg-emerald-400 transition-colors justify-center items-center gap-2">
                Join Network as Receiver
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Community Mode: Household Integrations */}
      <section className="relative py-24 bg-white border-b border-surface-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-[2.5rem] p-8 md:p-14 shadow-lg shadow-blue-900/5 flex flex-col md:flex-row items-center gap-12">
             <div className="flex-1 space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-xs uppercase tracking-widest border border-blue-200">
                  <HeartHandshake className="w-4 h-4" />
                  Now Online: Community Mode
                </div>
                <h2 className="text-4xl md:text-5xl font-extrabold text-surface-900 tracking-tight leading-tight">
                  Your kitchen can be a <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Force for Good.</span>
                </h2>
                <p className="text-lg text-surface-600 leading-relaxed max-w-lg">
                  Did you cook too much? Is your pantry overflowing? Zero Crumbs now supports hyper-localized extreme small-batch pick-ups directly from your front door.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row gap-4">
                   <Link to="/donor/register" className="inline-flex justify-center items-center px-8 py-4 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all hover:-translate-y-1 gap-2 border border-transparent">
                      Be an Everyday Food Hero <ArrowRight className="w-4 h-4" />
                   </Link>
                </div>
             </div>
             <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="bg-white p-6 rounded-2xl shadow-sm border border-surface-200 flex flex-col justify-center">
                    <h4 className="text-4xl font-black text-surface-900 mb-1">3–5 <span className="text-xl text-surface-500 font-bold">km</span></h4>
                    <p className="text-sm font-bold text-surface-500 uppercase tracking-widest">Aggressive Bounding</p>
                    <p className="text-sm mt-3 text-surface-600">Volunteers prioritized exclusively in your exact immediate neighborhood.</p>
                 </div>
                 <div className="bg-white p-6 rounded-2xl shadow-sm border border-surface-200 flex flex-col justify-center">
                    <ShieldCheck className="w-8 h-8 text-emerald-500 mb-3" />
                    <h4 className="text-lg font-black text-surface-900 mb-1">Smart Defrosting</h4>
                    <p className="text-sm font-bold text-surface-500 uppercase tracking-widest">Expiry Guard</p>
                    <p className="text-sm mt-3 text-surface-600">Built in temporal validation ensures your home-cooked meals never spoil in transit.</p>
                 </div>
             </div>
          </div>
        </div>
      </section>

    </div>
  );
}