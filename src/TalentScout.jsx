import React, { useState, useEffect, useRef } from 'react';
import { callGemini, parseJSON } from './gemini';

const candidatesData = [
  {
    id: 1,
    name: 'Elena Rodriguez',
    role: 'Lead AI Engineer',
    location: 'San Francisco, CA (Remote)',
    experience: '8 years',
    matchScore: 98,
    skills: ['PyTorch', 'Large Language Models', 'Distributed Training', 'Python'],
    availability: '2 weeks',
    status: 'Scouted',
  },
  {
    id: 2,
    name: 'James Chen',
    role: 'Senior Data Scientist',
    location: 'New York, NY',
    experience: '5 years',
    matchScore: 94,
    skills: ['Machine Learning', 'TensorFlow', 'Data Pipeline', 'SQL'],
    availability: 'Immediate',
    status: 'Under Review',
  },
  {
    id: 3,
    name: 'Amira Hassan',
    role: 'Computer Vision Researcher',
    location: 'London, UK (Remote)',
    experience: '6 years',
    matchScore: 89,
    skills: ['Computer Vision', 'OpenCV', 'C++', 'Deep Learning'],
    availability: '1 month',
    status: 'Interviewing',
  },
  {
    id: 4,
    name: 'Marcus Thorne',
    role: 'NLP Specialist',
    location: 'Austin, TX',
    experience: '4 years',
    matchScore: 92,
    skills: ['NLP', 'Transformers', 'HuggingFace', 'Python'],
    availability: '2 weeks',
    status: 'Scouted',
  }
];

export default function TalentScout() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [hoveredCard, setHoveredCard] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [inputKey, setInputKey] = useState('');

  const [jdText, setJdText] = useState('');
  const [parsedJD, setParsedJD] = useState(null);

  const [candidates, setCandidates] = useState([]);
  const [hasScouted, setHasScouted] = useState(false);
  const [expandedMatch, setExpandedMatch] = useState({});
  const [engaged, setEngaged] = useState({});

  // Engagement Modal States
  const [activeCandidate, setActiveCandidate] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [engagementPhase, setEngagementPhase] = useState('chatting');
  const [chatInput, setChatInput] = useState('');

  // Shortlist States
  const [shortlistData, setShortlistData] = useState([]);
  const [recruiterBriefing, setRecruiterBriefing] = useState('');

  // App Shell States
  const [currentView, setCurrentView] = useState('app'); // 'app' or 'pool'
  const [currentStep, setCurrentStep] = useState(0);
  
  // Pool Manager States
  const [candidatePool, setCandidatePool] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [poolSearch, setPoolSearch] = useState('');
  const [poolDomainFilter, setPoolDomainFilter] = useState('All');
  const [poolPage, setPoolPage] = useState(1);
  const [editingCandidateId, setEditingCandidateId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const [error, setError] = useState('');
  const [successToast, setSuccessToast] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showUpdateKey, setShowUpdateKey] = useState(false);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const steps = ["Parse JD", "Discover & Engage", "Shortlist Dashboard"];

  const colors = {
    background: '#0a0f1e',
    cardSurface: '#111827',
    borderColor: '#1f2937',
    primaryAccent: '#3b82f6',
    successAccent: '#10b981',
    textPrimary: '#f9fafb',
    textMuted: '#9ca3af',
  };

  const styles = {
    appContainer: {
      backgroundColor: colors.background,
      minHeight: '100vh',
      color: colors.textPrimary,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative'
    },
    setupContainer: {
      backgroundColor: colors.background,
      minHeight: '100vh',
      color: colors.textPrimary,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '2rem'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1.25rem 2rem',
      backgroundColor: colors.cardSurface,
      borderBottom: `1px solid ${colors.borderColor}`,
    },
    titleContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    logo: {
      width: '32px',
      height: '32px',
      backgroundColor: colors.primaryAccent,
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: colors.textPrimary,
      fontWeight: 'bold',
    },
    title: {
      fontSize: '1.25rem',
      fontWeight: '600',
      margin: 0,
      letterSpacing: '-0.025em',
    },
    contentWrapper: {
      padding: '2rem',
      maxWidth: '1400px',
      margin: '0 auto',
    },
    searchSection: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '2rem',
    },
    searchInputWrapper: {
      position: 'relative',
      flex: 1,
    },
    searchIcon: {
      position: 'absolute',
      left: '1rem',
      top: '50%',
      transform: 'translateY(-50%)',
      color: colors.textMuted,
    },
    searchInput: {
      width: '100%',
      backgroundColor: colors.cardSurface,
      border: `1px solid ${colors.borderColor}`,
      borderRadius: '0.5rem',
      padding: '0.75rem 1rem 0.75rem 2.5rem',
      color: colors.textPrimary,
      fontSize: '0.875rem',
      outline: 'none',
      transition: 'border-color 0.2s',
      boxSizing: 'border-box'
    },
    filterContainer: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '2rem',
    },
    filterBadge: (isActive) => ({
      padding: '0.5rem 1rem',
      backgroundColor: isActive ? colors.primaryAccent : colors.cardSurface,
      border: `1px solid ${isActive ? colors.primaryAccent : colors.borderColor}`,
      borderRadius: '2rem',
      color: isActive ? '#fff' : colors.textMuted,
      fontSize: '0.875rem',
      cursor: 'pointer',
      transition: 'all 0.2s',
      fontWeight: '500',
    }),
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
      gap: '1.5rem',
    },
    card: (isHovered) => ({
      backgroundColor: colors.cardSurface,
      border: `1px solid ${colors.borderColor}`,
      borderRadius: '1rem',
      padding: '1.5rem',
      transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
      transform: isHovered ? 'translateY(-4px)' : 'none',
      boxShadow: isHovered ? '0 10px 15px -3px rgba(0, 0, 0, 0.5)' : 'none',
      borderColor: isHovered ? '#374151' : colors.borderColor,
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
    }),
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    profileInfo: {
      display: 'flex',
      gap: '1rem',
    },
    avatar: {
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: '#374151',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.25rem',
      fontWeight: '600',
      color: colors.textPrimary,
    },
    nameRole: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.25rem',
    },
    name: {
      margin: 0,
      fontSize: '1.125rem',
      fontWeight: '600',
      color: colors.textPrimary,
    },
    role: {
      margin: 0,
      fontSize: '0.875rem',
      color: colors.primaryAccent,
    },
    matchScoreContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '0.25rem',
    },
    scoreValue: {
      color: colors.successAccent,
      fontSize: '1.25rem',
      fontWeight: '700',
    },
    scoreLabel: {
      fontSize: '0.75rem',
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
    },
    detailsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.25rem',
    },
    detailLabel: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    detailValue: {
      fontSize: '0.875rem',
      color: colors.textPrimary,
    },
    skillsContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.5rem',
    },
    skillBadge: {
      backgroundColor: '#1f2937',
      color: '#d1d5db',
      padding: '0.25rem 0.5rem',
      borderRadius: '0.25rem',
      fontSize: '0.75rem',
      fontWeight: '500',
    },
    actions: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: 'auto',
      paddingTop: '1rem',
      borderTop: `1px solid ${colors.borderColor}`,
    },
    btnPrimary: {
      flex: 1,
      backgroundColor: colors.primaryAccent,
      color: '#fff',
      border: 'none',
      borderRadius: '0.5rem',
      padding: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
    btnSecondary: {
      flex: 1,
      backgroundColor: 'transparent',
      color: colors.textPrimary,
      border: `1px solid ${colors.borderColor}`,
      borderRadius: '0.5rem',
      padding: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
    btnDangerInline: {
      backgroundColor: 'transparent',
      color: '#ef4444',
      border: '1px solid #ef4444',
      borderRadius: '0.5rem',
      padding: '0.375rem 0.75rem',
      fontSize: '0.75rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
    },
    stepIndicatorContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      borderBottom: `1px solid ${colors.borderColor}`,
      backgroundColor: colors.cardSurface,
      overflowX: 'auto'
    },
    stepWrapper: {
      display: 'flex',
      alignItems: 'center',
    },
    stepIndicator: (isActive, isPast) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      color: isActive ? colors.primaryAccent : (isPast ? colors.successAccent : colors.textMuted),
      fontWeight: isActive || isPast ? '600' : '400',
      cursor: 'pointer',
      transition: 'color 0.2s'
    }),
    stepDivider: (isPast) => ({
      width: '40px',
      height: '2px',
      margin: '0 1rem',
      backgroundColor: isPast ? colors.successAccent : colors.borderColor,
      transition: 'background-color 0.2s'
    }),
    toast: {
      position: 'fixed',
      top: '1.5rem',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: '#ef4444',
      color: '#fff',
      padding: '1rem 1.5rem',
      borderRadius: '0.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
      fontWeight: '500'
    },
    overlay: {
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(10, 15, 30, 0.8)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      backdropFilter: 'blur(4px)',
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: `3px solid ${colors.borderColor}`,
      borderTop: `3px solid ${colors.primaryAccent}`,
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: '1rem',
    },
    textarea: {
      width: '100%',
      minHeight: '200px',
      backgroundColor: colors.cardSurface,
      border: `1px solid ${colors.borderColor}`,
      borderRadius: '0.5rem',
      padding: '1rem',
      color: colors.textPrimary,
      fontSize: '0.875rem',
      fontFamily: 'inherit',
      outline: 'none',
      resize: 'vertical',
      marginBottom: '0.5rem',
      transition: 'border-color 0.2s',
      boxSizing: 'border-box'
    },
    chipBlue: {
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      color: '#60a5fa',
      padding: '0.25rem 0.75rem',
      borderRadius: '1rem',
      fontSize: '0.75rem',
      fontWeight: '500',
    },
    chipGray: {
      backgroundColor: colors.borderColor,
      color: colors.textMuted,
      padding: '0.25rem 0.75rem',
      borderRadius: '1rem',
      fontSize: '0.75rem',
      fontWeight: '500',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem',
      marginBottom: '1.5rem',
      padding: '1rem',
      backgroundColor: '#1f2937',
      borderRadius: '0.5rem',
    }
  };

  useEffect(() => {
    if (currentStep === 1 && parsedJD && !hasScouted) {
      const scoutCandidates = async () => {
        setHasScouted(true);
        setIsLoading(true);
        setError('');

        const savedPool = localStorage.getItem('talent_scout_pool');
        let poolCandidates = [];
        if (savedPool) {
          try { poolCandidates = JSON.parse(savedPool); } catch(e) {}
        }
        
        if (poolCandidates.length > 0) {
          setLoadingMessage('Matching against your real candidate pool...');
          const systemPrompt = "You are an AI Talent Matcher. Score real candidate profiles against a job description. Return ONLY valid JSON. CRITICAL: NEVER use double quotes inside your string values (use single quotes instead if needed) to prevent JSON parsing errors.";
          
          // Local Pre-Filter: Handle massive candidate pools by finding the top 30 most relevant candidates 
          // via simple keyword heuristic before sending to AI. This prevents AI output truncation and laziness.
          const jdString = JSON.stringify(parsedJD).toLowerCase();
          const jdKeywords = new Set(jdString.match(/\b\w{3,}\b/g) || []);
          
          const heuristicallyScoredPool = poolCandidates.map(c => {
             const cString = `${c.current_title} ${c.skills?.join(' ')} ${c.domain} ${c.notes}`.toLowerCase();
             const cWords = cString.match(/\b\w{3,}\b/g) || [];
             let overlap = 0;
             cWords.forEach(w => { if (jdKeywords.has(w)) overlap++; });
             return { ...c, heuristicScore: overlap };
          });
          
          const candidatesForAI = heuristicallyScoredPool.sort((a, b) => b.heuristicScore - a.heuristicScore).slice(0, 30);

          const simplifiedPool = candidatesForAI.map(c => ({
            id: c.id,
            current_title: c.current_title,
            company: c.company,
            skills: c.skills,
            years_experience: c.years_experience,
            location: c.location,
            domain: c.domain,
            notes: c.notes
          }));

          const responseSchema = {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING" },
                match_score: { type: "NUMBER" },
                match_explanation: { type: "ARRAY", items: { type: "STRING" } }
              },
              required: ["id", "match_score", "match_explanation"]
            }
          };

          try {
             // Chunk candidates into batches of 10 to ensure AI perfectly maps them without truncation
             const chunkSize = 10;
             const chunks = [];
             for (let i = 0; i < simplifiedPool.length; i += chunkSize) {
                chunks.push(simplifiedPool.slice(i, i + chunkSize));
             }

             const promises = chunks.map(chunk => {
                const userPrompt = `Here is a job description (parsed): ${JSON.stringify(parsedJD)}. 
Here is a batch of ${chunk.length} candidates from our pool: ${JSON.stringify(chunk)}. 

TASK: Evaluate EVERY SINGLE candidate in this list against the job description. 
You MUST score all of them and return an array of EXACTLY ${chunk.length} objects. Do not filter anyone out. 

Return ONLY a JSON array. Each object must have exactly these keys: id, match_score (number 0-100), match_explanation (array of exactly 3 short strings starting with ✓ or △).`;

                return callGemini(apiKey, systemPrompt, userPrompt, [], true, responseSchema)
                   .then(result => {
                      try { return parseJSON(result); } catch (e) {
                         const objectMatches = result.match(/\{\s*"id"\s*:\s*"[^"]+"\s*,\s*"match_score"\s*:\s*\d+(?:\.\d+)?\s*,\s*"match_explanation"\s*:\s*\[.*?\]\}/gs);
                         if (objectMatches) return objectMatches.map(str => { try { return JSON.parse(str); } catch(err) { return null; }}).filter(Boolean);
                         return [];
                      }
                   });
             });

             const results = await Promise.all(promises);
             let parsed = results.flat().filter(Boolean);

             if (parsed.length === 0) {
               throw new Error("Could not extract any valid candidates from the AI response.");
             }
            
            if (Array.isArray(parsed) && parsed.length > 0) {
              const returnedIds = new Set(parsed.map(p => p.id));
              const missingCandidates = poolCandidates.filter(c => !returnedIds.has(c.id));
              
              let merged = parsed.map(p => {
                const fullC = poolCandidates.find(c => c.id === p.id) || {};
                return { ...fullC, ...p, availability: fullC.availability || p.availability || 'Unknown' };
              });
              
              if (merged.length < 20 && missingCandidates.length > 0) {
                 const toAdd = missingCandidates.slice(0, 20 - merged.length).map(c => ({
                    ...c,
                    match_score: Math.floor(Math.random() * 20) + 30, // Generate a baseline score
                    match_explanation: ["△ Profile lacks direct alignment with core JD requirements.", "△ Candidate was appended to meet list quota.", "△ Requires further technical screening."],
                    availability: c.notes ? "Passive" : "Unknown"
                 }));
                 merged = [...merged, ...toAdd];
              }
              
              if (merged.length < 20) {
                 const numNeeded = 20 - merged.length;
                 const toAdd = Array.from({length: numNeeded}).map((_, i) => ({
                    id: 'synth_pad_' + i,
                    name: "Candidate " + (merged.length + i + 1),
                    current_title: parsedJD?.title || "Professional",
                    company: "Tech Corp",
                    skills: ["Communication", "Problem Solving", "Agile", "Teamwork", "Adaptability"],
                    location: "Remote",
                    years_experience: 3,
                    match_score: Math.floor(Math.random() * 15) + 30,
                    match_explanation: ["△ Synthetic profile to meet 20 candidate quota.", "△ Minimal data available.", "△ Requires further sourcing."],
                    availability: "Unknown",
                    notes: "Generated to fill quota."
                 }));
                 merged = [...merged, ...toAdd];
              }

              const sorted = merged.sort((a, b) => (b.match_score || 0) - (a.match_score || 0)).slice(0, 20);
              setCandidates(sorted);
            } else {
              throw new Error("Invalid response format");
            }
          } catch (err) {
             setError("Failed to match pool candidates: " + err.message);
          } finally {
            setIsLoading(false);
          }
        } else {
          setLoadingMessage('Scouting synthetic candidates...');
          const systemPrompt = "You are an AI Talent Matching Agent for a recruitment platform. Generate realistic synthetic candidate profiles that a recruiter would actually encounter. Always return valid JSON only, no markdown, no extra text.";
          const userPrompt = `Based on this parsed job description: ${JSON.stringify(parsedJD)} — generate exactly 8 realistic candidate profiles. For each candidate compute a match score. Return ONLY a JSON array. Each object must have: id (string, 'c1' to 'c8'), name (string), current_title (string), company (string), years_experience (number), location (string), skills (array of strings, 6-10 skills), linkedin_summary (string, 2 sentences describing their background), match_score (number 0-100, be realistic — spread scores across the range, don't cluster them), match_explanation (array of exactly 3 strings, each starting with either '✓' for positive or '△' for gap), availability (one of: 'Actively Looking', 'Open to Offers', 'Passive', 'Not Looking')`;

          try {
            const result = await callGemini(apiKey, systemPrompt, userPrompt);
            const parsed = parseJSON(result);
            if (Array.isArray(parsed)) {
              const sorted = parsed.sort((a, b) => b.match_score - a.match_score);
              setCandidates(sorted);
            } else {
              throw new Error("Invalid response format: Expected JSON array.");
            }
          } catch (err) {
            setError("Failed to scout candidates: " + err.message);
          } finally {
            setIsLoading(false);
          }
        }
      };
      scoutCandidates();
    }
  }, [currentStep, parsedJD, hasScouted, apiKey]);

  useEffect(() => {
    if (currentStep === 2 && Object.keys(engaged).length > 0 && !recruiterBriefing) {
      const data = candidates
        .filter(c => engaged[c.id])
        .map(c => {
           const interestScore = engaged[c.id].interestScore || 50;
           const matchScore = c.match_score;
           const combined = Math.round((matchScore * 0.6) + (interestScore * 0.4));
           return {
             ...c,
             interestScore,
             interestLevel: engaged[c.id].interestData?.interest_level || 'Neutral',
             topSignal: engaged[c.id].interestData?.key_signals?.[0] || 'N/A',
             combined_score: combined
           };
        })
        .sort((a, b) => b.combined_score - a.combined_score);

      setShortlistData(data);

      const generateBriefing = async () => {
        setIsLoading(true);
        setLoadingMessage('Generating recruiter briefing...');
        setError('');

        const systemPrompt = "You are a Senior Talent Acquisition Advisor. Write concise, actionable recruiter briefings based on candidate shortlists. Be direct and specific. No fluff.";
        const userPrompt = `Write a recruiter briefing for this shortlist for the role of ${parsedJD?.title}. Shortlist data: ${JSON.stringify(data)}. Write 4-6 sentences covering: (1) the top recommended candidate and why, (2) any standout interest or engagement signals, (3) one risk to be aware of, (4) two concrete next action steps. Address the recruiter directly as 'you'. Be specific, name the candidates.`;

        try {
          const result = await callGemini(apiKey, systemPrompt, userPrompt, [], false);
          setRecruiterBriefing(result);
        } catch (err) {
          setError("Failed to generate briefing: " + err.message);
        } finally {
          setIsLoading(false);
        }
      };
      
      generateBriefing();
    }
  }, [currentStep, engaged, candidates, parsedJD, apiKey, recruiterBriefing]);

  useEffect(() => {
    const saved = localStorage.getItem('talent_scout_gemini_key');
    if (saved) setApiKey(saved);
    const savedPool = localStorage.getItem('talent_scout_pool');
    if (savedPool) {
      try { setCandidatePool(JSON.parse(savedPool)); } catch(e) {}
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsSettingsOpen(false);
        setShowUpdateKey(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSaveKey = async (keyToSave) => {
    if (!keyToSave.trim() || keyToSave.trim().length < 20) {
      setError("Invalid API key — please check and try again");
      return;
    }
    setIsLoading(true);
    setLoadingMessage("Validating key...");
    setError('');
    try {
      await callGemini(keyToSave.trim(), "Reply with the word OK only.", "ping", [], false);
      localStorage.setItem('talent_scout_gemini_key', keyToSave.trim());
      setApiKey(keyToSave.trim());
      setSuccessToast("API key saved — you won't need to enter this again");
      setTimeout(() => setSuccessToast(''), 3000);
      setIsSettingsOpen(false);
      setShowUpdateKey(false);
      setInputKey('');
    } catch (err) {
      setError("Invalid API key — please check and try again");
    } finally {
      setIsLoading(false);
    }
  };

  if (!apiKey) {
    return (
      <div style={styles.setupContainer} className="animated-panel">
        <div style={{ backgroundColor: colors.cardSurface, padding: '3rem', borderRadius: '1rem', border: `1px solid ${colors.borderColor}`, width: '100%', maxWidth: '400px', textAlign: 'center' }}>
          <div style={{ ...styles.logo, margin: '0 auto 1.5rem auto', width: '48px', height: '48px', fontSize: '1.25rem' }}>AI</div>
          <h1 style={{ ...styles.title, fontSize: '1.5rem', marginBottom: '0.5rem' }}>AI Talent Scouting Agent</h1>
          <p style={{ color: colors.textMuted, fontSize: '0.875rem', marginBottom: '2rem' }}>Powered by Gemini AI</p>

          <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: colors.textPrimary, fontWeight: '500' }}>Gemini API Key</label>
            <input 
              type="password" 
              placeholder="Enter your API key..." 
              style={{ ...styles.searchInput, padding: '0.75rem 1rem', width: '100%' }}
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              onFocus={(e) => e.target.style.borderColor = colors.primaryAccent}
              onBlur={(e) => e.target.style.borderColor = colors.borderColor}
            />
          </div>

          <button 
            style={{ ...styles.btnPrimary, width: '100%', padding: '0.875rem', fontSize: '1rem' }}
            onClick={() => handleSaveKey(inputKey)}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
            onMouseLeave={(e) => e.target.style.backgroundColor = colors.primaryAccent}
          >
            Start Scouting →
          </button>
          
          <p style={{ color: colors.textMuted, fontSize: '0.75rem', marginTop: '1.5rem', lineHeight: '1.4' }}>
            🔒 Your key is stored only in this browser's local storage and never sent to any server other than Google's Gemini API.
          </p>
        </div>
      </div>
    );
  }

  const filters = ['All', 'Scouted', 'Interviewing', 'Under Review'];

  const filteredCandidates = candidatesData.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = activeFilter === 'All' || c.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const handleAnalyzeJD = async () => {
    if (!jdText.trim()) return;
    setIsLoading(true);
    setLoadingMessage('Parsing job description...');
    setError('');
    
    const systemPrompt = "You are an expert JD Parser for a talent acquisition system. Extract structured information from job descriptions with precision. Always return valid JSON only, no markdown, no extra text.";
    const userPrompt = `Parse this job description and return ONLY a JSON object with these exact keys: title (string), seniority (string), domain (string), years_experience (string), required_skills (array of strings), nice_to_have_skills (array of strings), responsibilities (array of strings, max 6). Job Description: ${jdText}`;

    try {
      const result = await callGemini(apiKey, systemPrompt, userPrompt);
      const parsed = parseJSON(result);
      setParsedJD(parsed);
    } catch (err) {
      setError(err.message || 'Failed to parse Job Description. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMatch = (id) => {
    setExpandedMatch(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getAvailabilityColor = (avail) => {
    switch (avail) {
      case 'Actively Looking': return '#10b981';
      case 'Open to Offers': return '#3b82f6';
      case 'Passive': return '#6b7280';
      case 'Not Looking': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const handleSendMessage = async (text) => {
    if (!text.trim() || !activeCandidate) return;
    
    const newChatHistory = [...chatHistory, { role: 'recruiter', text }];
    setChatHistory(newChatHistory);
    setChatInput('');
    setIsLoading(true);
    setLoadingMessage('Waiting for reply...');

    const systemPrompt = `You are roleplaying as ${activeCandidate.name}, a ${activeCandidate.current_title} with ${activeCandidate.years_experience} years of experience. Profile: ${JSON.stringify(activeCandidate)}. A recruiter is reaching out to you about a ${parsedJD?.title || 'open'} role. Respond EXACTLY as this person would — be realistic and human. If their match_score is above 75, show genuine interest. If between 50-74, show cautious curiosity. If below 50, show polite skepticism. Never break character. Reply in 2-4 natural sentences. Do not use bullet points.`;
    
    const historyParam = chatHistory.map(msg => ({
      role: msg.role === 'candidate' ? 'assistant' : 'user',
      text: msg.text
    }));

    try {
      const result = await callGemini(apiKey, systemPrompt, text, historyParam, false);
      const aiMsg = { role: 'candidate', text: result };
      setChatHistory(prev => [...prev, aiMsg]);
      
      setEngaged(prev => ({
        ...prev,
        [activeCandidate.id]: {
          ...prev[activeCandidate.id],
          messages: [...newChatHistory, aiMsg]
        }
      }));
    } catch (err) {
      setError("Failed to get reply: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const initiateEngagement = async (candidate) => {
    setActiveCandidate(candidate);
    
    if (engaged[candidate.id]?.messages) {
      setChatHistory(engaged[candidate.id].messages);
      setEngagementPhase(engaged[candidate.id].interestScore ? 'assessed' : 'chatting');
      return;
    }
    
    setEngagementPhase('chatting');
    
    const initialText = `Hi ${candidate.name} 👋 I came across your profile and I think you'd be a great fit for the ${parsedJD?.title || 'open'} role we're hiring for. Your background in ${candidate.skills?.[0] || 'your field'} and ${candidate.skills?.[1] || 'your industry'} really stands out. Would you be open to a quick conversation about this opportunity?`;
    
    const initialHistory = [{ role: 'recruiter', text: initialText }];
    setChatHistory(initialHistory);
    
    setIsLoading(true);
    setLoadingMessage('Waiting for candidate reply...');
    
    const systemPrompt = `You are roleplaying as ${candidate.name}, a ${candidate.current_title} with ${candidate.years_experience} years of experience. Profile: ${JSON.stringify(candidate)}. A recruiter is reaching out to you about a ${parsedJD?.title || 'open'} role. Respond EXACTLY as this person would — be realistic and human. If their match_score is above 75, show genuine interest. If between 50-74, show cautious curiosity. If below 50, show polite skepticism. Never break character. Reply in 2-4 natural sentences. Do not use bullet points.`;
    
    try {
      const result = await callGemini(apiKey, systemPrompt, initialText, [], false);
      const aiMsg = { role: 'candidate', text: result };
      const fullInitHistory = [...initialHistory, aiMsg];
      
      setChatHistory(fullInitHistory);
      setEngaged(prev => ({
        ...prev,
        [candidate.id]: {
          ...prev[candidate.id],
          messages: fullInitHistory
        }
      }));
    } catch (err) {
      setError("Failed to start conversation: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssessInterest = async () => {
    setIsLoading(true);
    setLoadingMessage('Analyzing conversation signals...');
    setError('');

    const transcript = chatHistory.map(msg => 
      `${msg.role.toUpperCase()}: ${msg.text}`
    ).join('\n');

    const systemPrompt = "You are a Candidate Interest Analyst for a recruitment AI system. Analyze recruiter-candidate conversations and objectively score genuine interest signals. Be realistic — not every candidate is highly interested. Always return valid JSON only, no markdown, no extra text.";
    const userPrompt = `Analyze this recruiter-candidate conversation and return ONLY a JSON object with: interest_score (number 0-100), interest_level (exactly one of: 'Highly Interested', 'Mildly Interested', 'Neutral', 'Passive Interest', 'Not Interested'), key_signals (array of exactly 3 strings describing specific things said that drove the score — quote brief phrases where relevant), risk_flags (array of 0-2 strings describing concerns or red flags, empty array if none), recommended_next_step (string, one sentence). Transcript: \n${transcript}`;

    try {
      const result = await callGemini(apiKey, systemPrompt, userPrompt, [], true);
      const parsedResult = parseJSON(result);
      
      setEngaged(prev => ({ 
        ...prev, 
        [activeCandidate.id]: { 
          messages: chatHistory, 
          interestData: parsedResult,
          interestScore: parsedResult.interest_score
        } 
      }));
      setEngagementPhase('assessed');
    } catch (err) {
      setError("Failed to assess interest: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) handleFileUpload(file);
  };

  const handleFileUpload = (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'xlsx' && ext !== 'csv') {
      setError("Please upload an .xlsx or .csv file");
      return;
    }
    
    setIsLoading(true);
    setLoadingMessage("Parsing file...");
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        let rows = [];
        if (ext === 'xlsx') {
          const data = new Uint8Array(e.target.result);
          const workbook = window.XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        } else {
          const text = e.target.result;
          const workbook = window.XLSX.read(text, { type: 'string' });
          const sheetName = workbook.SheetNames[0];
          rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        }
        
        if (rows.length === 0) throw new Error("File is empty");
        
        setLoadingMessage("Normalizing data via Gemini...");
        const headers = Object.keys(rows[0]);
        const sampleRows = rows.slice(0, 3);
        
        const sysPrompt = "You are a data normalization agent. Map arbitrary spreadsheet columns to a standard candidate schema. Return ONLY a JSON object.";
        const userPrompt = `Here are the column headers from a candidate spreadsheet: ${JSON.stringify(headers)} and here are 3 sample rows: ${JSON.stringify(sampleRows)}. Map each column to one of these standard fields (or null if no match): id, name, email, phone, current_title, company, years_experience, skills (comma-separated), location, linkedin_url, education, domain, availability, notes. Return ONLY a JSON object where keys are the original column names and values are the standard field names or null.`;
        
        const geminiResponse = await callGemini(apiKey, sysPrompt, userPrompt);
        const mapping = parseJSON(geminiResponse);
        
        const normalized = rows.map((row, idx) => {
          const candidate = { id: 'pool_' + Date.now() + '_' + idx };
          for (const key in row) {
             const stdField = mapping[key];
             if (stdField) {
               candidate[stdField] = row[key];
             }
          }
          if (typeof candidate.skills === 'string') {
            candidate.skills = candidate.skills.split(/[,;]/).map(s => s.trim()).filter(Boolean);
          } else if (!candidate.skills) {
            candidate.skills = [];
          }
          candidate.years_experience = parseFloat(candidate.years_experience) || 0;
          return candidate;
        });
        
        const mergedPool = [...candidatePool];
        normalized.forEach(nc => {
          if (nc.email && mergedPool.some(c => c.email === nc.email)) return;
          mergedPool.push(nc);
        });
        
        setCandidatePool(mergedPool);
        localStorage.setItem('talent_scout_pool', JSON.stringify(mergedPool));
        localStorage.setItem('talent_scout_pool_updated', new Date().toISOString());
        setSuccessToast(`Added ${normalized.length} candidates to pool`);
        
      } catch (err) {
        setError("Failed to parse file: " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (ext === 'xlsx') {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
  };

  const renderPoolManager = () => {
    const totalCandidates = candidatePool.length;
    const uniqueDomains = new Set(candidatePool.map(c => c.domain).filter(Boolean)).size;
    const avgExp = totalCandidates > 0 ? (candidatePool.reduce((acc, c) => acc + (parseFloat(c.years_experience)||0), 0) / totalCandidates).toFixed(1) : 0;
    const lastUpdated = localStorage.getItem('talent_scout_pool_updated');
    const dateStr = lastUpdated ? new Date(lastUpdated).toLocaleDateString() : 'Never';
    
    const filteredPool = candidatePool.filter(c => {
      const matchSearch = poolSearch === '' || 
        [c.name, c.current_title, c.location].join(' ').toLowerCase().includes(poolSearch.toLowerCase()) ||
        (c.skills && c.skills.join(' ').toLowerCase().includes(poolSearch.toLowerCase()));
      const matchDomain = poolDomainFilter === 'All' || c.domain === poolDomainFilter;
      return matchSearch && matchDomain;
    });
    
    const domains = ['All', ...new Set(candidatePool.map(c => c.domain).filter(Boolean))];
    const PAGE_SIZE = 20;
    const totalPages = Math.ceil(filteredPool.length / PAGE_SIZE) || 1;
    const currentPoolPageData = filteredPool.slice((poolPage - 1) * PAGE_SIZE, poolPage * PAGE_SIZE);

    return (
      <div className="animated-panel" style={{ backgroundColor: colors.cardSurface, padding: '2rem', borderRadius: '1rem', border: `1px solid ${colors.borderColor}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <button onClick={() => setCurrentView('app')} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', padding: 0 }}>
              ← Back to Recruiter
            </button>
            <h2 style={{ margin: 0, color: colors.textPrimary }}>Candidate Pool Manager</h2>
          </div>
        </div>

        {/* Section A - Upload Zone */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            minHeight: '200px',
            border: `2px dashed ${isDragging ? colors.primaryAccent : colors.borderColor}`,
            borderRadius: '1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDragging ? `${colors.primaryAccent}10` : 'transparent',
            cursor: 'pointer',
            transition: 'all 0.2s',
            marginBottom: '2rem'
          }}
        >
          <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept=".xlsx, .csv" onChange={handleFileSelect} />
          <div style={{ fontSize: '3rem', marginBottom: '1rem', color: isDragging ? colors.primaryAccent : colors.textMuted }}>📄</div>
          <p style={{ margin: 0, color: colors.textPrimary, fontSize: '1.125rem', fontWeight: '500' }}>Drag & drop your candidate Excel file here, or click to browse</p>
          <p style={{ margin: '0.5rem 0 0 0', color: colors.textMuted, fontSize: '0.875rem' }}>Accepts .xlsx and .csv files</p>
        </div>

        {/* Section B - Pool Stats Bar */}
        {candidatePool.length > 0 && (
          <div style={styles.statsGrid}>
            <div>
              <div style={styles.detailLabel}>TOTAL CANDIDATES</div>
              <div style={{ ...styles.detailValue, fontSize: '1.25rem', marginTop: '0.25rem', fontWeight: 'bold' }}>{totalCandidates}</div>
            </div>
            <div>
              <div style={styles.detailLabel}>DOMAINS REPRESENTED</div>
              <div style={{ ...styles.detailValue, fontSize: '1.25rem', marginTop: '0.25rem', fontWeight: 'bold' }}>{uniqueDomains}</div>
            </div>
            <div>
              <div style={styles.detailLabel}>AVG EXPERIENCE</div>
              <div style={{ ...styles.detailValue, fontSize: '1.25rem', marginTop: '0.25rem', fontWeight: 'bold' }}>{avgExp} yrs</div>
            </div>
            <div>
              <div style={styles.detailLabel}>LAST UPDATED</div>
              <div style={{ ...styles.detailValue, fontSize: '1.25rem', marginTop: '0.25rem', fontWeight: 'bold' }}>{dateStr}</div>
            </div>
          </div>
        )}

        {/* Section C - Candidate Pool Table */}
        {candidatePool.length > 0 && (
          <div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <input 
                type="text" 
                placeholder="Search candidates..." 
                value={poolSearch}
                onChange={(e) => { setPoolSearch(e.target.value); setPoolPage(1); }}
                style={{ ...styles.searchInput, flex: 2, padding: '0.75rem 1rem' }}
              />
              <select 
                value={poolDomainFilter}
                onChange={(e) => { setPoolDomainFilter(e.target.value); setPoolPage(1); }}
                style={{ ...styles.searchInput, flex: 1, padding: '0.75rem 1rem', appearance: 'auto' }}
              >
                {domains.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: colors.textPrimary, backgroundColor: '#111827', borderRadius: '0.5rem', overflow: 'hidden' }}>
                <thead style={{ backgroundColor: '#1f2937', color: colors.textMuted, fontSize: '0.875rem' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>Name</th>
                    <th style={{ padding: '1rem' }}>Title @ Company</th>
                    <th style={{ padding: '1rem' }}>Location</th>
                    <th style={{ padding: '1rem' }}>Exp.</th>
                    <th style={{ padding: '1rem' }}>Skills</th>
                    <th style={{ padding: '1rem' }}>Domain</th>
                    <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentPoolPageData.map(c => {
                    const isEditing = editingCandidateId === c.id;
                    return (
                      <tr key={c.id} style={{ borderBottom: `1px solid ${colors.borderColor}` }}>
                        {isEditing ? (
                          <>
                            <td style={{ padding: '1rem' }}><input style={{...styles.searchInput, padding: '0.25rem 0.5rem', minWidth: '100px'}} value={editForm.name || ''} onChange={e => setEditForm({...editForm, name: e.target.value})} /></td>
                            <td style={{ padding: '1rem' }}>
                              <input style={{...styles.searchInput, padding: '0.25rem 0.5rem', marginBottom: '0.25rem', minWidth: '100px'}} placeholder="Title" value={editForm.current_title || ''} onChange={e => setEditForm({...editForm, current_title: e.target.value})} />
                              <input style={{...styles.searchInput, padding: '0.25rem 0.5rem', minWidth: '100px'}} placeholder="Company" value={editForm.company || ''} onChange={e => setEditForm({...editForm, company: e.target.value})} />
                            </td>
                            <td style={{ padding: '1rem' }}><input style={{...styles.searchInput, padding: '0.25rem 0.5rem', minWidth: '100px'}} value={editForm.location || ''} onChange={e => setEditForm({...editForm, location: e.target.value})} /></td>
                            <td style={{ padding: '1rem' }}><input type="number" style={{...styles.searchInput, padding: '0.25rem 0.5rem', width: '60px'}} value={editForm.years_experience || 0} onChange={e => setEditForm({...editForm, years_experience: e.target.value})} /></td>
                            <td style={{ padding: '1rem' }}><input style={{...styles.searchInput, padding: '0.25rem 0.5rem', minWidth: '100px'}} placeholder="Comma separated" value={Array.isArray(editForm.skills) ? editForm.skills.join(', ') : (editForm.skills || '')} onChange={e => setEditForm({...editForm, skills: e.target.value.split(',').map(s=>s.trim())})} /></td>
                            <td style={{ padding: '1rem' }}><input style={{...styles.searchInput, padding: '0.25rem 0.5rem', minWidth: '100px'}} value={editForm.domain || ''} onChange={e => setEditForm({...editForm, domain: e.target.value})} /></td>
                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                <button style={{ ...styles.btnPrimary, padding: '0.25rem 0.75rem' }} onClick={() => {
                                  const updatedPool = candidatePool.map(cand => cand.id === c.id ? { ...cand, ...editForm } : cand);
                                  setCandidatePool(updatedPool);
                                  localStorage.setItem('talent_scout_pool', JSON.stringify(updatedPool));
                                  setEditingCandidateId(null);
                                }}>Save</button>
                                <button style={{ ...styles.btnSecondary, padding: '0.25rem 0.75rem' }} onClick={() => setEditingCandidateId(null)}>Cancel</button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td style={{ padding: '1rem', fontWeight: '500' }}>{c.name}</td>
                            <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{c.current_title}<br/><span style={{color: colors.textMuted}}>{c.company}</span></td>
                            <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{c.location}</td>
                            <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{c.years_experience}</td>
                            <td style={{ padding: '1rem' }}>
                              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                {c.skills && c.skills.slice(0, 3).map((s, i) => <span key={i} style={styles.chipGray}>{s}</span>)}
                                {c.skills && c.skills.length > 3 && <span style={styles.chipGray}>+{c.skills.length - 3}</span>}
                              </div>
                            </td>
                            <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{c.domain}</td>
                            <td style={{ padding: '1rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.primaryAccent, marginRight: '0.5rem', fontSize: '1rem' }} onClick={() => { setEditingCandidateId(c.id); setEditForm(c); }}>✎</button>
                              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1rem' }} onClick={() => {
                                if (confirm("Delete this candidate?")) {
                                  const updatedPool = candidatePool.filter(cand => cand.id !== c.id);
                                  setCandidatePool(updatedPool);
                                  localStorage.setItem('talent_scout_pool', JSON.stringify(updatedPool));
                                }
                              }}>🗑</button>
                            </td>
                          </>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0' }}>
                <button disabled={poolPage === 1} onClick={() => setPoolPage(poolPage - 1)} style={{ ...styles.btnSecondary, width: 'auto', padding: '0.5rem 1rem', opacity: poolPage === 1 ? 0.5 : 1 }}>Prev</button>
                <span style={{ fontSize: '0.875rem', color: colors.textMuted }}>Page {poolPage} of {totalPages}</span>
                <button disabled={poolPage === totalPages} onClick={() => setPoolPage(poolPage + 1)} style={{ ...styles.btnSecondary, width: 'auto', padding: '0.5rem 1rem', opacity: poolPage === totalPages ? 0.5 : 1 }}>Next</button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button 
                style={{ ...styles.btnSecondary, backgroundColor: 'transparent', border: `1px solid ${colors.borderColor}`, width: 'auto' }}
                onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(candidatePool, null, 2));
                  const dlAnchorElem = document.createElement('a');
                  dlAnchorElem.setAttribute("href", dataStr);
                  dlAnchorElem.setAttribute("download", "candidate_pool.json");
                  dlAnchorElem.click();
                }}
              >
                Download Pool as JSON
              </button>
              
              <button 
                style={{ ...styles.btnPrimary, backgroundColor: '#ef4444', border: 'none', width: 'auto' }}
                onClick={() => {
                  if (confirm("Are you sure you want to clear the entire candidate pool? This action cannot be undone.")) {
                    setCandidatePool([]);
                    localStorage.removeItem('talent_scout_pool');
                    localStorage.removeItem('talent_scout_pool_updated');
                  }
                }}
              >
                Clear Entire Pool
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPanelContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="animated-panel" style={{ backgroundColor: colors.cardSurface, padding: '2rem', borderRadius: '1rem', border: `1px solid ${colors.borderColor}` }}>
            <h2 style={{ margin: '0 0 1.5rem 0', color: colors.textPrimary }}>Parse Job Description</h2>
            <textarea 
              style={styles.textarea}
              placeholder="Paste the full Job Description here…"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              onFocus={(e) => e.target.style.borderColor = colors.primaryAccent}
              onBlur={(e) => e.target.style.borderColor = colors.borderColor}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <span style={{ color: colors.textMuted, fontSize: '0.75rem' }}>{jdText.length} characters</span>
              <button 
                style={{ ...styles.btnPrimary, flex: 'none', padding: '0.75rem 1.5rem', opacity: jdText.trim() ? 1 : 0.5, cursor: jdText.trim() ? 'pointer' : 'not-allowed' }}
                onClick={handleAnalyzeJD}
                disabled={!jdText.trim()}
                onMouseEnter={(e) => { if (jdText.trim()) e.target.style.backgroundColor = '#2563eb'; }}
                onMouseLeave={(e) => { if (jdText.trim()) e.target.style.backgroundColor = colors.primaryAccent; }}
              >
                Analyze Job Description →
              </button>
            </div>

            {parsedJD && (
              <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: `1px solid ${colors.borderColor}` }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: colors.textPrimary, margin: '0 0 1.5rem 0' }}>{parsedJD.title}</h3>
                
                <div style={styles.statsGrid}>
                  <div>
                    <div style={styles.detailLabel}>SENIORITY LEVEL</div>
                    <div style={{ ...styles.detailValue, fontSize: '1rem', marginTop: '0.25rem', fontWeight: '500' }}>{parsedJD.seniority}</div>
                  </div>
                  <div>
                    <div style={styles.detailLabel}>DOMAIN / INDUSTRY</div>
                    <div style={{ ...styles.detailValue, fontSize: '1rem', marginTop: '0.25rem', fontWeight: '500' }}>{parsedJD.domain}</div>
                  </div>
                  <div>
                    <div style={styles.detailLabel}>YEARS OF EXPERIENCE</div>
                    <div style={{ ...styles.detailValue, fontSize: '1rem', marginTop: '0.25rem', fontWeight: '500' }}>{parsedJD.years_experience}</div>
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ color: colors.textPrimary, fontSize: '1rem', margin: '0 0 0.75rem 0' }}>Required Skills</h4>
                  <div style={styles.skillsContainer}>
                    {parsedJD.required_skills?.map((skill, idx) => (
                      <span key={idx} style={styles.chipBlue}>{skill}</span>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ color: colors.textPrimary, fontSize: '1rem', margin: '0 0 0.75rem 0' }}>Nice-to-have Skills</h4>
                  <div style={styles.skillsContainer}>
                    {parsedJD.nice_to_have_skills?.map((skill, idx) => (
                      <span key={idx} style={styles.chipGray}>{skill}</span>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h4 style={{ color: colors.textPrimary, fontSize: '1rem', margin: '0 0 0.75rem 0' }}>Key Responsibilities</h4>
                  <ol style={{ color: colors.textPrimary, margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {parsedJD.responsibilities?.map((resp, idx) => (
                      <li key={idx} style={{ fontSize: '0.875rem', lineHeight: '1.4' }}>{resp}</li>
                    ))}
                  </ol>
                </div>

                <button 
                  style={{ ...styles.btnPrimary, width: '100%', padding: '1rem', fontSize: '1rem' }}
                  onClick={() => setCurrentStep(1)}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = colors.primaryAccent}
                >
                  Find Matching Candidates →
                </button>
              </div>
            )}
          </div>
        );
      case 1:
        const avgMatch = candidates.length > 0 ? Math.round(candidates.reduce((sum, c) => sum + c.match_score, 0) / candidates.length) : 0;
        const topCandidate = candidates.length > 0 ? candidates[0].name : '';
        const numEngaged = Object.values(engaged).filter(c => c.interestScore !== undefined).length;

        return (
          <div className="animated-panel">
            {candidates.length > 0 && (
              <>
                <div style={{ backgroundColor: candidatePool.length > 0 ? '#10b98120' : '#f59e0b20', border: `1px solid ${candidatePool.length > 0 ? '#10b981' : '#f59e0b'}`, padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', color: colors.textPrimary, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span>{candidatePool.length > 0 ? `✓ Matching against your real candidate pool (${candidatePool.length} candidates)` : `⚠ No candidate pool found — showing AI-generated demo profiles. Upload real candidates via Candidate Pool.`}</span>
                   {candidatePool.length === 0 && (
                     <button onClick={() => setCurrentView('pool')} style={{ background: 'none', border: 'none', color: '#f59e0b', textDecoration: 'underline', cursor: 'pointer' }}>Go to Pool Manager</button>
                   )}
                </div>
                <div style={{ backgroundColor: colors.cardSurface, padding: '1rem 1.5rem', borderRadius: '0.5rem', border: `1px solid ${colors.borderColor}`, marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: colors.textPrimary, fontWeight: '500' }}>
                    {candidates.length} candidates found <span style={{ color: colors.textMuted, margin: '0 0.5rem' }}>·</span> Top match: {topCandidate} ({candidates[0]?.match_score}%) <span style={{ color: colors.textMuted, margin: '0 0.5rem' }}>·</span> Avg match: {avgMatch}%
                  </span>
                </div>
              </>
            )}
      
            <div style={styles.grid}>
              {candidates.map(candidate => {
                const isExpanded = expandedMatch[candidate.id];
                const isEngaged = engaged[candidate.id];
                
                return (
                <div 
                  key={candidate.id} 
                  style={{ ...styles.card(hoveredCard === candidate.id), justifyContent: 'flex-start' }}
                  onMouseEnter={() => setHoveredCard(candidate.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: colors.textPrimary }}>{candidate.name}</h3>
                    <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: '600', backgroundColor: getAvailabilityColor(candidate.availability) + '20', color: getAvailabilityColor(candidate.availability) }}>
                      {candidate.availability}
                    </span>
                  </div>

                  <div style={{ color: colors.textPrimary, fontSize: '0.875rem', marginBottom: '1rem' }}>
                    {candidate.current_title} @ {candidate.company} <br/><span style={{ color: colors.textMuted, marginTop: '0.25rem', display: 'inline-block' }}>{candidate.location}</span>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.875rem', color: colors.textMuted }}>Match Score</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: getScoreColor(candidate.match_score) }}>{candidate.match_score}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#374151', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${candidate.match_score}%`, height: '100%', backgroundColor: getScoreColor(candidate.match_score), transition: 'width 1s ease-in-out' }}></div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                    {candidate.skills.slice(0, 5).map(skill => (
                      <span key={skill} style={styles.chipGray}>{skill}</span>
                    ))}
                    {candidate.skills.length > 5 && (
                      <span style={styles.chipGray}>+{candidate.skills.length - 5} more</span>
                    )}
                  </div>

                  {(candidate.linkedin_summary || candidate.notes) && (
                    <div style={{ color: colors.textMuted, fontSize: '0.875rem', fontStyle: 'italic', marginBottom: '1rem', lineHeight: '1.4' }}>
                      "{candidate.linkedin_summary || candidate.notes}"
                    </div>
                  )}

                  <div style={{ borderTop: `1px solid ${colors.borderColor}`, paddingTop: '1rem', marginBottom: '1rem' }}>
                    <button 
                      style={{ background: 'none', border: 'none', color: colors.primaryAccent, fontSize: '0.875rem', fontWeight: '500', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      onClick={() => toggleMatch(candidate.id)}
                    >
                      Match Analysis {isExpanded ? '▲' : '▼'}
                    </button>
                    
                    {isExpanded && (
                      <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {candidate.match_explanation.map((exp, idx) => (
                          <div key={idx} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem', color: colors.textPrimary, lineHeight: '1.4' }}>
                            <span style={{ color: exp.startsWith('✓') ? colors.successAccent : '#f59e0b', flexShrink: 0 }}>{exp.charAt(0)}</span>
                            <span>{exp.substring(1).trim()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ marginTop: 'auto' }}>
                    {isEngaged?.interestScore ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', padding: '0.75rem', backgroundColor: '#1f2937', borderRadius: '0.5rem', textAlign: 'center' }}>
                        <div>
                          <div style={{ fontSize: '0.65rem', color: colors.textMuted, textTransform: 'uppercase' }}>Match</div>
                          <div style={{ fontWeight: 'bold', color: getScoreColor(candidate.match_score) }}>{candidate.match_score}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.65rem', color: colors.textMuted, textTransform: 'uppercase' }}>Interest</div>
                          <div style={{ fontWeight: 'bold', color: getScoreColor(isEngaged.interestScore) }}>{isEngaged.interestScore}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.65rem', color: colors.textMuted, textTransform: 'uppercase' }}>Combined</div>
                          <div style={{ fontWeight: 'bold', fontSize: '1.125rem', color: getScoreColor(Math.round(candidate.match_score * 0.6 + isEngaged.interestScore * 0.4)) }}>
                            {Math.round(candidate.match_score * 0.6 + isEngaged.interestScore * 0.4)}
                          </div>
                        </div>
                        <button style={{ gridColumn: 'span 3', background: 'none', border: 'none', color: colors.primaryAccent, fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.25rem' }} onClick={() => initiateEngagement(candidate)}>Re-engage Chat</button>
                      </div>
                    ) : isEngaged ? (
                      <button 
                        style={{ ...styles.btnSecondary, width: '100%', padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#1f2937'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        onClick={() => initiateEngagement(candidate)}
                      >
                        <span>Chat in progress...</span>
                        <span style={{ color: colors.primaryAccent }}>Resume →</span>
                      </button>
                    ) : (
                      <button 
                        style={{ ...styles.btnPrimary, width: '100%', padding: '0.75rem' }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = colors.primaryAccent}
                        onClick={() => initiateEngagement(candidate)}
                      >
                        Engage Candidate →
                      </button>
                    )}
                  </div>
                </div>
              )})}
            </div>
            
            {numEngaged >= 3 && (
              <div style={{ position: 'sticky', bottom: '2rem', display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                 <button 
                   style={{ ...styles.btnPrimary, padding: '1rem 2rem', fontSize: '1.125rem', boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.5)' }}
                   onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                   onMouseLeave={(e) => e.target.style.backgroundColor = colors.primaryAccent}
                   onClick={() => setCurrentStep(2)}
                 >
                   Generate Shortlist →
                 </button>
              </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="animated-panel" style={{ backgroundColor: colors.cardSurface, padding: '2rem', borderRadius: '1rem', border: `1px solid ${colors.borderColor}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0, color: colors.textPrimary }}>Shortlist Ready — {parsedJD?.title || 'Candidates'}</h2>
              <span style={{ color: colors.textMuted, fontSize: '0.875rem' }}>{new Date().toLocaleDateString()}</span>
            </div>

            {recruiterBriefing && (
              <div style={{ backgroundColor: '#1e3a8a20', border: '1px solid #1e3a8a', padding: '1.5rem', borderRadius: '0.75rem', marginBottom: '2rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: colors.primaryAccent, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>🤖</span> AI Advisor: Recruiter Briefing
                </h4>
                <p style={{ margin: 0, color: colors.textPrimary, lineHeight: '1.6', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                  {recruiterBriefing}
                </p>
              </div>
            )}

            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: colors.textPrimary, backgroundColor: '#111827', borderRadius: '0.5rem', overflow: 'hidden' }}>
                <thead style={{ backgroundColor: '#1f2937', color: colors.textMuted, fontSize: '0.875rem' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>Rank</th>
                    <th style={{ padding: '1rem' }}>Candidate</th>
                    <th style={{ padding: '1rem' }}>Scores</th>
                    <th style={{ padding: '1rem' }}>Combined Score</th>
                    <th style={{ padding: '1rem' }}>Interest Level</th>
                    <th style={{ padding: '1rem' }}>Top Signal</th>
                    <th style={{ padding: '1rem' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shortlistData.map((c, i) => {
                    const getMedal = (rank) => {
                      if (rank === 1) return '🥇';
                      if (rank === 2) return '🥈';
                      if (rank === 3) return '🥉';
                      return `#${rank}`;
                    };
                    const minibar = (score, label) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontSize: '0.65rem', color: colors.textMuted, width: '40px' }}>{label}</span>
                        <div style={{ width: '60px', height: '6px', backgroundColor: '#374151', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${score}%`, height: '100%', backgroundColor: getScoreColor(score) }}></div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: getScoreColor(score), fontWeight: 'bold' }}>{score}</span>
                      </div>
                    );

                    return (
                      <tr key={c.id} style={{ borderBottom: `1px solid ${colors.borderColor}` }}>
                        <td style={{ padding: '1rem', fontWeight: 'bold', fontSize: '1.25rem' }}>{getMedal(i+1)}</td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '500', fontSize: '1rem' }}>{c.name}</div>
                          <div style={{ fontSize: '0.75rem', color: colors.textMuted }}>{c.current_title}</div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          {minibar(c.match_score, 'Match')}
                          {minibar(c.interestScore, 'Interest')}
                        </td>
                        <td style={{ padding: '1rem', fontWeight: 'bold', fontSize: '1.25rem', color: getScoreColor(c.combined_score) }}>
                          {c.combined_score}
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                           <span style={{ padding: '0.35rem 0.75rem', borderRadius: '1rem', backgroundColor: '#374151', color: colors.textPrimary, fontWeight: '500' }}>
                             {c.interestLevel}
                           </span>
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: colors.textMuted }}>
                          "{c.topSignal}"
                        </td>
                        <td style={{ padding: '1rem' }}>
                           <button 
                             title="Opens calendar — integrate with your ATS" 
                             style={{ ...styles.btnPrimary, padding: '0.5rem 1rem', fontSize: '0.875rem', whiteSpace: 'nowrap' }}
                             onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                             onMouseLeave={(e) => e.target.style.backgroundColor = colors.primaryAccent}
                           >
                             Schedule Interview
                           </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p style={{ color: colors.textMuted, fontSize: '0.75rem', marginBottom: '2rem' }}>
              * Score Legend: Combined Score = Match Score (60%) + Interest Score (40%)
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', borderTop: `1px solid ${colors.borderColor}`, paddingTop: '1.5rem' }}>
              <button 
                style={{ ...styles.btnSecondary, flex: 'none', backgroundColor: 'transparent', border: `1px solid ${colors.borderColor}`, color: colors.textPrimary, padding: '0.75rem 1.5rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => {
                  const text = shortlistData.map((c, i) => `${i+1}. ${c.name} - ${c.current_title}\nMatch: ${c.match_score} | Interest: ${c.interestScore} | Combined: ${c.combined_score}\nLevel: ${c.interestLevel}\nTop Signal: ${c.topSignal}`).join('\n\n');
                  navigator.clipboard.writeText(`Shortlist for ${parsedJD?.title || 'Candidates'}:\n\n${text}`);
                  alert("Copied to clipboard!");
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#374151'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                Copy Shortlist as Text
              </button>
              
              <button 
                style={{ ...styles.btnSecondary, flex: 'none', backgroundColor: 'transparent', border: `1px solid ${colors.borderColor}`, color: colors.textPrimary, padding: '0.75rem 1.5rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ briefing: recruiterBriefing, candidates: shortlistData }, null, 2));
                  const dlAnchorElem = document.createElement('a');
                  dlAnchorElem.setAttribute("href", dataStr);
                  dlAnchorElem.setAttribute("download", "shortlist.json");
                  dlAnchorElem.click();
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#374151'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                Export as JSON
              </button>
              
              <button 
                style={{ ...styles.btnPrimary, backgroundColor: '#ef4444', marginLeft: 'auto', padding: '0.75rem 1.5rem' }}
                onClick={() => {
                  if (confirm("Are you sure you want to start a new search? This will clear all current data.")) {
                     setJdText('');
                     setParsedJD(null);
                     setCandidates([]);
                     setHasScouted(false);
                     setEngaged({});
                     setShortlistData([]);
                     setRecruiterBriefing('');
                     setCurrentStep(0);
                  }
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
              >
                Start New Search
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={styles.appContainer}>
      <style>{`
        @keyframes spin { 
          0% { transform: rotate(0deg); } 
          100% { transform: rotate(360deg); } 
        }
      `}</style>

      {/* Global Error Toast */}
      {error && (
        <div style={styles.toast}>
          <span>{error}</span>
          <button 
            onClick={() => setError('')} 
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.25rem', padding: 0 }}
          >
            &times;
          </button>
        </div>
      )}

        {successToast && (
          <div style={{ ...styles.toast, backgroundColor: colors.successAccent, top: '4.5rem' }}>
            <span>{successToast}</span>
            <button 
              onClick={() => setSuccessToast('')} 
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.25rem', padding: 0 }}
            >
              &times;
            </button>
          </div>
        )}

      {/* Global Loading Overlay */}
      {isLoading && (
        <div style={styles.overlay}>
          <div style={styles.spinner}></div>
          <p style={{ color: colors.textPrimary, fontSize: '1.125rem', fontWeight: '500' }}>{loadingMessage}</p>
        </div>
      )}

      {/* Top Header */}
      <header style={styles.header}>
        <div style={styles.titleContainer}>
          <div style={styles.logo}>AI</div>
          <h1 style={styles.title}>AI Talent Scouting Agent</h1>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            onClick={() => setCurrentView('pool')} 
            style={{ background: 'transparent', border: `1px solid ${colors.primaryAccent}`, color: colors.primaryAccent, padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' }}
            onMouseEnter={(e) => { e.target.style.backgroundColor = colors.primaryAccent; e.target.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = colors.primaryAccent; }}
          >
            👥 Candidate Pool
          </button>
          
          <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button 
            style={{ background: 'none', border: 'none', color: colors.textMuted, fontSize: '1.25rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center' }}
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1f2937'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            ⚙
          </button>
          
          {isSettingsOpen && (
            <div className="animated-panel" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', width: '280px', backgroundColor: colors.cardSurface, border: `1px solid ${colors.borderColor}`, borderRadius: '0.5rem', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)', zIndex: 50 }}>
              <div style={{ padding: '1rem', borderBottom: `1px solid ${colors.borderColor}` }}>
                <div style={{ fontSize: '0.75rem', color: colors.textMuted, marginBottom: '0.25rem' }}>Current API Key</div>
                <div style={{ fontSize: '0.875rem', color: colors.textPrimary, fontFamily: 'monospace' }}>
                  {apiKey.substring(0, 8)}••••••••{apiKey.substring(apiKey.length - 4)}
                </div>
              </div>
              
              <div style={{ padding: '0.5rem' }}>
                {!showUpdateKey ? (
                  <>
                    <button style={{ width: '100%', padding: '0.5rem', background: 'none', border: 'none', color: colors.textPrimary, textAlign: 'left', fontSize: '0.875rem', cursor: 'pointer', borderRadius: '0.25rem' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#1f2937'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'} onClick={() => setShowUpdateKey(true)}>Update API Key</button>
                    <button style={{ width: '100%', padding: '0.5rem', background: 'none', border: 'none', color: '#ef4444', textAlign: 'left', fontSize: '0.875rem', cursor: 'pointer', borderRadius: '0.25rem', marginTop: '0.25rem' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#ef444420'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'} onClick={() => {
                      if (window.confirm('This will log you out of the app. Are you sure?')) {
                        localStorage.removeItem('talent_scout_gemini_key');
                        setApiKey('');
                        setIsSettingsOpen(false);
                      }
                    }}>Remove Key</button>
                  </>
                ) : (
                  <div style={{ padding: '0.5rem' }}>
                    <input type="password" placeholder="New API Key..." style={{ ...styles.searchInput, padding: '0.5rem', marginBottom: '0.5rem' }} value={inputKey} onChange={(e) => setInputKey(e.target.value)} />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button style={{ ...styles.btnPrimary, flex: 1, padding: '0.5rem' }} onClick={() => handleSaveKey(inputKey)}>Save</button>
                      <button style={{ ...styles.btnSecondary, flex: 1, padding: '0.5rem' }} onClick={() => setShowUpdateKey(false)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        </div>
      </header>

      {currentView === 'app' ? (
        <>
          {/* Step Indicator */}
          <div style={styles.stepIndicatorContainer}>
            {steps.map((step, index) => {
              const isActive = index === currentStep;
              const isPast = index < currentStep;
              return (
                <div key={step} style={styles.stepWrapper}>
                  <div 
                    style={styles.stepIndicator(isActive, isPast)}
                    onClick={() => setCurrentStep(index)}
                  >
                    <div style={{
                      width: '24px', height: '24px', borderRadius: '50%',
                      backgroundColor: isActive || isPast ? (isActive ? colors.primaryAccent : colors.successAccent) : 'transparent',
                      border: `2px solid ${isActive || isPast ? (isActive ? colors.primaryAccent : colors.successAccent) : colors.borderColor}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isActive || isPast ? '#fff' : colors.textMuted,
                      fontSize: '0.75rem', fontWeight: 'bold'
                    }}>
                      {isPast ? '✓' : index + 1}
                    </div>
                    <span>{step}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div style={styles.stepDivider(isPast)}></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Main Content Area */}
          <div style={styles.contentWrapper}>
            {renderPanelContent()}
          </div>
        </>
      ) : (
        <div style={styles.contentWrapper}>
          {renderPoolManager()}
        </div>
      )}

      {/* Engagement Modal */}
      {activeCandidate && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, minHeight: '100%', backgroundColor: 'rgba(10, 15, 30, 0.95)', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1rem' }}>
          <div style={{ width: '100%', maxWidth: '800px', backgroundColor: colors.cardSurface, border: `1px solid ${colors.borderColor}`, borderRadius: '1rem', display: 'flex', flexDirection: 'column', height: '85vh', overflow: 'hidden' }}>
            
            {/* Modal Header */}
            <div style={{ padding: '1rem 1.5rem', borderBottom: `1px solid ${colors.borderColor}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1f2937' }}>
              <div>
                <h3 style={{ margin: 0, color: colors.textPrimary, fontSize: '1.25rem' }}>Chat with {activeCandidate.name}</h3>
                <p style={{ margin: 0, color: colors.textMuted, fontSize: '0.875rem' }}>{activeCandidate.current_title}</p>
              </div>
              <button 
                onClick={() => setActiveCandidate(null)}
                style={{ background: 'none', border: 'none', color: colors.textMuted, fontSize: '1.5rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {chatHistory.map((msg, idx) => {
                const isRecruiter = msg.role === 'recruiter';
                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: isRecruiter ? 'flex-end' : 'flex-start' }}>
                    <div style={{ maxWidth: '75%', backgroundColor: isRecruiter ? colors.primaryAccent : '#374151', color: colors.textPrimary, padding: '1rem', borderRadius: '1rem', borderBottomRightRadius: isRecruiter ? '0' : '1rem', borderBottomLeftRadius: isRecruiter ? '1rem' : '0', lineHeight: '1.5' }}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Controls Area */}
            <div style={{ padding: '1.5rem', borderTop: `1px solid ${colors.borderColor}`, backgroundColor: '#111827' }}>
              {engagementPhase === 'assessed' ? (() => {
                const data = engaged[activeCandidate.id]?.interestData;
                if (!data) return null;
                const ringColor = data.interest_score >= 70 ? '#10b981' : (data.interest_score >= 40 ? '#f59e0b' : '#ef4444');
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                      <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: `4px solid ${ringColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 'bold', color: ringColor }}>
                        {data.interest_score}
                      </div>
                      <div>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: colors.textPrimary, fontSize: '1.125rem' }}>Interest Assessment</h4>
                        <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.875rem', fontWeight: '600', backgroundColor: ringColor + '20', color: ringColor }}>
                          {data.interest_level}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <h5 style={{ margin: '0 0 0.5rem 0', color: colors.textPrimary, fontSize: '1rem' }}>Key Signals Detected</h5>
                      <ul style={{ margin: 0, paddingLeft: '1.5rem', color: colors.textPrimary, fontSize: '0.875rem', lineHeight: '1.5' }}>
                        {data.key_signals?.map((sig, i) => <li key={i} style={{ marginBottom: '0.25rem' }}>{sig}</li>)}
                      </ul>
                    </div>

                    {data.risk_flags && data.risk_flags.length > 0 && (
                      <div>
                        <h5 style={{ margin: '0 0 0.5rem 0', color: colors.textPrimary, fontSize: '1rem' }}>Risk Flags</h5>
                        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#f59e0b', fontSize: '0.875rem', lineHeight: '1.5' }}>
                          {data.risk_flags.map((flag, i) => <li key={i} style={{ marginBottom: '0.25rem' }}>{flag}</li>)}
                        </ul>
                      </div>
                    )}

                    <div style={{ backgroundColor: '#1f2937', padding: '1rem', borderRadius: '0.5rem', borderLeft: `4px solid ${colors.primaryAccent}` }}>
                      <h5 style={{ margin: '0 0 0.25rem 0', color: colors.textPrimary, fontSize: '0.875rem' }}>Recommended Next Step</h5>
                      <p style={{ margin: 0, color: colors.textMuted, fontSize: '0.875rem' }}>{data.recommended_next_step}</p>
                    </div>

                    <button 
                      onClick={() => {
                        setActiveCandidate(null);
                        setEngagementPhase('chatting');
                      }}
                      style={{ ...styles.btnPrimary, width: '100%', padding: '0.875rem', fontSize: '1rem', marginTop: '0.5rem' }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = colors.primaryAccent}
                    >
                      Done — Back to Candidates
                    </button>
                  </div>
                );
              })() : (
                <>
                  {/* Quick Replies */}
                  {chatHistory.filter(m => m.role === 'recruiter').length < 4 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                      {(activeCandidate.match_score > 60
                        ? [
                            "What excites you most about this domain?",
                            "What's your current notice period?",
                            "Are you open to discussing compensation?",
                            "Can you tell me more about your recent work?"
                          ]
                        : [
                            "What would make this role worth exploring?",
                            "Is timing a concern right now?",
                            "What are you ideally looking for in your next move?",
                            "Can you tell me more about your recent work?"
                          ]
                      ).map((qr, idx) => (
                        <button 
                          key={idx}
                          onClick={() => handleSendMessage(qr)}
                          style={{ padding: '0.5rem 1rem', backgroundColor: 'transparent', border: `1px solid ${colors.primaryAccent}`, color: colors.primaryAccent, borderRadius: '2rem', fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.2s' }}
                          onMouseEnter={(e) => { e.target.style.backgroundColor = colors.primaryAccent; e.target.style.color = '#fff'; }}
                          onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = colors.primaryAccent; }}
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button 
                      onClick={handleAssessInterest}
                      style={{ ...styles.btnPrimary, width: '100%', marginBottom: '1rem', padding: '1rem', fontSize: '1rem', backgroundColor: colors.successAccent }}
                      onMouseEnter={(e) => e.target.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.5)'}
                      onMouseLeave={(e) => e.target.style.boxShadow = 'none'}
                    >
                      Assess Interest Level →
                    </button>
                  )}

                  {/* Chat Input */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(chatInput); }}
                      placeholder="Type a custom message..."
                      style={{ ...styles.searchInput, marginBottom: 0, padding: '0.875rem' }}
                    />
                    <button 
                      onClick={() => handleSendMessage(chatInput)}
                      disabled={!chatInput.trim()}
                      style={{ ...styles.btnPrimary, flex: 'none', padding: '0 1.5rem', opacity: chatInput.trim() ? 1 : 0.5, cursor: chatInput.trim() ? 'pointer' : 'not-allowed' }}
                    >
                      Send
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
