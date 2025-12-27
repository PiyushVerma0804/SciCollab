import { Link } from 'react-router-dom';
import { Layers, Zap, Users, Globe, ArrowRight, Sparkles } from 'lucide-react';
import CosmicBackground from '../components/CosmicBackground';

const Landing = () => {
  return (
    <div className="min-h-screen cosmic-bg relative overflow-hidden">
      <CosmicBackground />
      
      {/* Header */}
      <header className="px-4 py-6 relative z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3 animate-slide-down">
            <div className="relative">
              <Layers className="w-10 h-10 text-cosmic-400 animate-float" />
              <div className="absolute inset-0 blur-xl bg-cosmic-500 opacity-50 animate-pulse-slow"></div>
            </div>
            <span className="text-2xl font-display font-bold gradient-text-animated">SciCollab</span>
          </div>
          <div className="flex items-center space-x-4 animate-slide-down">
            <Link
              to="/demo"
              className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all font-medium shadow-glow-sm hover:shadow-glow-md transform hover:scale-105"
            >
              <span className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>Demo</span>
              </span>
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 text-white hover:text-cosmic-300 font-medium transition-all hover:scale-105"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-6 py-2 btn btn-primary"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center relative z-10">
        <div className="max-w-3xl mx-auto animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 animate-slide-up">
            <span className="gradient-text-animated glow-text">
              Collaborative 3D
            </span>
            <br />
            <span className="text-white">
              Scientific Visualization
            </span>
          </h1>
          <p className="text-xl text-white/80 mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Upload, visualize, and collaborate on 3D scientific datasets in real-time.
            Perfect for research teams, educators, and professionals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link
              to="/register"
              className="px-8 py-4 btn btn-primary text-lg font-semibold flex items-center justify-center space-x-2 group"
            >
              <span>Start Free</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 btn btn-secondary text-lg font-semibold"
            >
              Sign In
            </Link>
          </div>
        </div>
        
        {/* Floating 3D elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-cosmic-500/20 rounded-full blur-2xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-nebula-purple/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-40 right-20 w-16 h-16 bg-nebula-cyan/20 rounded-full blur-2xl animate-float" style={{ animationDelay: '2s' }}></div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-16 relative z-10">
        <h2 className="text-4xl font-display font-bold text-center mb-4">
          <span className="gradient-text-animated">Why Choose SciCollab?</span>
        </h2>
        <p className="text-center text-white/70 mb-12 text-lg">Powerful features for modern scientific collaboration</p>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="card card-3d group">
            <div className="w-16 h-16 bg-gradient-to-br from-cosmic-500 to-cosmic-600 rounded-2xl flex items-center justify-center mb-4 shadow-cosmic group-hover:shadow-cosmic-lg transition-all">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-display font-bold text-white mb-3">
              Real-Time Collaboration
            </h3>
            <p className="text-white/70">
              Work together with your team in real-time. See camera movements, annotations, 
              and changes instantly across all connected users.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="card card-3d group" style={{ animationDelay: '0.1s' }}>
            <div className="w-16 h-16 bg-gradient-to-br from-nebula-purple to-nebula-pink rounded-2xl flex items-center justify-center mb-4 shadow-cosmic group-hover:shadow-cosmic-lg transition-all">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-display font-bold text-white mb-3">
              Interactive Annotations
            </h3>
            <p className="text-white/70">
              Add 3D markers, notes, and measurements directly on your models. 
              Collaborate with your team using built-in chat functionality.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="card card-3d group" style={{ animationDelay: '0.2s' }}>
            <div className="w-16 h-16 bg-gradient-to-br from-nebula-blue to-nebula-cyan rounded-2xl flex items-center justify-center mb-4 shadow-cosmic group-hover:shadow-cosmic-lg transition-all">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-display font-bold text-white mb-3">
              Multiple 3D Formats
            </h3>
            <p className="text-white/70">
              Support for GLB, GLTF, OBJ, and PLY file formats. 
              Upload models up to 100MB and visualize them instantly.
            </p>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-display font-bold text-center mb-4">
            <span className="gradient-text-animated">Perfect For</span>
          </h2>
          <p className="text-center text-white/70 mb-12 text-lg">Empowering diverse teams across industries</p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center glass-card p-8 transform hover:scale-105 transition-all duration-300">
              <div className="text-6xl mb-4 animate-float">🔬</div>
              <h3 className="text-xl font-display font-bold text-white mb-2">Researchers</h3>
              <p className="text-white/70">
                Collaborate on molecular structures, medical scans, and scientific data
              </p>
            </div>
            <div className="text-center glass-card p-8 transform hover:scale-105 transition-all duration-300" style={{ animationDelay: '0.1s' }}>
              <div className="text-6xl mb-4 animate-float" style={{ animationDelay: '1s' }}>🎓</div>
              <h3 className="text-xl font-display font-bold text-white mb-2">Educators</h3>
              <p className="text-white/70">
                Teach with interactive 3D models and engage students in real-time
              </p>
            </div>
            <div className="text-center glass-card p-8 transform hover:scale-105 transition-all duration-300" style={{ animationDelay: '0.2s' }}>
              <div className="text-6xl mb-4 animate-float" style={{ animationDelay: '2s' }}>🏢</div>
              <h3 className="text-xl font-display font-bold text-white mb-2">Teams</h3>
              <p className="text-white/70">
                Review designs, prototypes, and collaborate across departments
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center relative z-10">
        <div className="glass-card p-12 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-cosmic-600/20 to-nebula-purple/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative z-10">
            <h2 className="text-5xl font-display font-bold mb-4">
              <span className="gradient-text-animated glow-text">Ready to Get Started?</span>
            </h2>
            <p className="text-xl mb-8 text-white/80">
              Join researchers and teams collaborating on 3D scientific data
            </p>
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 px-8 py-4 bg-white text-cosmic-900 text-lg rounded-lg hover:bg-white/90 transition-all font-semibold shadow-cosmic hover:shadow-cosmic-lg transform hover:scale-105 group"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-md text-white py-8 border-t border-white/10 relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Layers className="w-6 h-6 text-cosmic-400 animate-pulse-slow" />
            <span className="text-lg font-display font-semibold gradient-text-animated">SciCollab</span>
          </div>
          <p className="text-white/60 text-sm">
            Collaborative Scientific Visualization Platform
          </p>
          <p className="text-white/40 text-sm mt-2">
            © 2024 SciCollab. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
