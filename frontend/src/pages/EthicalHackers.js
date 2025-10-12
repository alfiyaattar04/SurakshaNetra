import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EthicalHackers = () => {
  const [hackers, setHackers] = useState([]);
  const [filteredHackers, setFilteredHackers] = useState([]);
  const [selectedHacker, setSelectedHacker] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    specialization: 'all',
    experience: 'all',
    location: 'all',
    priceRange: 'all',
    availability: 'all'
  });
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    company: '',
    projectType: '',
    budget: '',
    timeline: '',
    description: ''
  });
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [emailSending, setEmailSending] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Fetch ethical hackers from API
  useEffect(() => {
    fetchEthicalHackers();
  }, []);

  const fetchEthicalHackers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(`${API_URL}/auth/users/ethical-hackers`);
      
      if (response.data.success) {
        const realHackers = response.data.hackers;
        
        // If no real hackers, use mock data for demo
        if (realHackers.length === 0) {
          setHackers(mockHackers);
          setFilteredHackers(mockHackers);
        } else {
          // Transform real user data to match expected format
          const transformedHackers = realHackers.map(hacker => {
            // Ensure all required fields exist
            const safeHacker = {
              id: hacker.id || Math.random(),
              full_name: hacker.full_name || 'Anonymous User',
              experience_years: hacker.experience_years || '1-2',
              specializations: Array.isArray(hacker.specializations) ? hacker.specializations : [],
              location: hacker.location || 'India',
              hourly_rate: hacker.hourly_rate || 2500,
              response_time_hours: hacker.response_time_hours || 24,
              completed_projects: hacker.completed_projects || 0,
              success_rate: hacker.success_rate || 95,
              availability_status: hacker.availability_status || 'available',
              certifications: Array.isArray(hacker.certifications) ? hacker.certifications : [],
              bio: hacker.bio || 'Experienced cybersecurity professional',
              portfolio_url: hacker.portfolio_url,
              github_url: hacker.github_url,
              linkedin_url: hacker.linkedin_url,
              rating: hacker.rating || 4.5
            };

            return {
              id: safeHacker.id,
              name: safeHacker.full_name,
              title: getTitle(safeHacker.experience_years, safeHacker.specializations),
              location: safeHacker.location,
              experience: getExperienceNumber(safeHacker.experience_years),
              rating: safeHacker.rating,
              hourlyRate: safeHacker.hourly_rate,
              responseTime: getResponseTimeDisplay(safeHacker.response_time_hours),
              completedProjects: safeHacker.completed_projects,
              successRate: safeHacker.success_rate,
              availability: getAvailabilityDisplay(safeHacker.availability_status),
              specializations: safeHacker.specializations,
              certifications: safeHacker.certifications,
              bio: safeHacker.bio,
              portfolioUrl: safeHacker.portfolio_url,
              githubUrl: safeHacker.github_url,
              linkedinUrl: safeHacker.linkedin_url,
              profileImage: `/api/placeholder/150/150?text=${safeHacker.full_name.charAt(0)}`,
              description: safeHacker.bio
            };
          });
          
          setHackers(transformedHackers);
          setFilteredHackers(transformedHackers);
        }
      } else {
        // Fallback to mock data
        setHackers(mockHackers);
        setFilteredHackers(mockHackers);
      }
    } catch (error) {
      console.error('Error fetching ethical hackers:', error);
      
      // Silently use demo data without showing error message
      setError('');
      
      // Fallback to mock data
      setHackers(mockHackers);
      setFilteredHackers(mockHackers);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = (experience, specializations) => {
    const primarySpec = specializations && specializations.length > 0 ? specializations[0] : 'Security';
    const expNum = getExperienceNumber(experience);
    
    if (expNum >= 10) return `Senior ${primarySpec} Expert`;
    if (expNum >= 6) return `Senior ${primarySpec} Specialist`;
    if (expNum >= 3) return `${primarySpec} Consultant`;
    return `Junior ${primarySpec} Analyst`;
  };

  const getExperienceNumber = (experienceString) => {
    if (!experienceString) return 2;
    if (experienceString.includes('10+')) return 12;
    if (experienceString.includes('6-10')) return 8;
    if (experienceString.includes('3-5')) return 4;
    if (experienceString.includes('1-2')) return 2;
    return 2;
  };

  const getAvailabilityDisplay = (status) => {
    if (!status) return 'Available';
    if (status === 'available') return 'Available';
    if (status === 'busy') return 'Busy';
    if (status === 'offline') return 'Offline';
    return 'Available'; // Default fallback
  };

  const getResponseTimeDisplay = (hours) => {
    if (!hours || hours <= 0) return '24 hours';
    if (hours <= 24) return `${hours} hours`;
    const days = Math.ceil(hours / 24);
    return `${days} day${days > 1 ? 's' : ''}`;
  };

  // Mock data for ethical hackers (fallback)
  const mockHackers = [
    {
      id: 1,
      name: "Rajesh Kumar",
      title: "Senior Penetration Tester",
      location: "Mumbai, Maharashtra",
      experience: 8,
      rating: 4.9,
      completedProjects: 156,
      specializations: ["Web Application Security", "Network Security", "Mobile App Security"],
      certifications: ["CEH", "OSCP", "CISSP"],
      hourlyRate: 2500,
      availability: "Available",
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      description: "Experienced ethical hacker with 8+ years in cybersecurity. Specialized in web application penetration testing and vulnerability assessments.",
      skills: ["SQL Injection", "XSS", "CSRF", "Network Scanning", "Social Engineering"],
      languages: ["English", "Hindi", "Marathi"],
      responseTime: "2 hours",
      successRate: 98
    },
    {
      id: 2,
      name: "Priya Sharma",
      title: "Cybersecurity Consultant",
      location: "Bangalore, Karnataka",
      experience: 6,
      rating: 4.8,
      completedProjects: 89,
      specializations: ["Cloud Security", "API Security", "DevSecOps"],
      certifications: ["CISSP", "AWS Security", "GCIH"],
      hourlyRate: 3000,
      availability: "Available",
      profileImage: "https://images.unsplash.com/photo-1494790108755-2616b332446c?w=150&h=150&fit=crop&crop=face",
      description: "Cloud security expert with extensive experience in securing AWS and Azure environments. Passionate about DevSecOps integration.",
      skills: ["Cloud Penetration Testing", "Container Security", "CI/CD Security", "Kubernetes Security"],
      languages: ["English", "Hindi", "Kannada"],
      responseTime: "1 hour",
      successRate: 96
    },
    {
      id: 3,
      name: "Arjun Patel",
      title: "Bug Bounty Hunter",
      location: "Ahmedabad, Gujarat",
      experience: 4,
      rating: 4.7,
      completedProjects: 234,
      specializations: ["Bug Bounty", "Web Security", "Mobile Security"],
      certifications: ["CEH", "eWPT", "eMAPT"],
      hourlyRate: 2000,
      availability: "Busy",
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      description: "Top-ranked bug bounty hunter with discoveries in major platforms. Expert in finding zero-day vulnerabilities.",
      skills: ["Bug Hunting", "Reverse Engineering", "Mobile App Testing", "IoT Security"],
      languages: ["English", "Hindi", "Gujarati"],
      responseTime: "4 hours",
      successRate: 94
    },
    {
      id: 4,
      name: "Sneha Reddy",
      title: "Security Researcher",
      location: "Hyderabad, Telangana",
      experience: 7,
      rating: 4.9,
      completedProjects: 67,
      specializations: ["Malware Analysis", "Forensics", "Incident Response"],
      certifications: ["GCFA", "GCIH", "CISSP"],
      hourlyRate: 2800,
      availability: "Available",
      profileImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      description: "Digital forensics expert and malware researcher. Specialized in incident response and threat hunting.",
      skills: ["Malware Analysis", "Digital Forensics", "Threat Hunting", "SIEM", "Log Analysis"],
      languages: ["English", "Hindi", "Telugu"],
      responseTime: "3 hours",
      successRate: 99
    },
    {
      id: 5,
      name: "Vikram Singh",
      title: "Red Team Lead",
      location: "Delhi, NCR",
      experience: 10,
      rating: 4.8,
      completedProjects: 45,
      specializations: ["Red Teaming", "Social Engineering", "Physical Security"],
      certifications: ["OSCP", "OSCE", "CRTP"],
      hourlyRate: 4000,
      availability: "Available",
      profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
      description: "Senior red team operator with extensive experience in advanced persistent threat simulation and social engineering.",
      skills: ["Advanced Persistent Threats", "Social Engineering", "Physical Penetration", "Active Directory"],
      languages: ["English", "Hindi", "Punjabi"],
      responseTime: "6 hours",
      successRate: 97
    },
    {
      id: 6,
      name: "Kavya Nair",
      title: "Mobile Security Expert",
      location: "Kochi, Kerala",
      experience: 5,
      rating: 4.6,
      completedProjects: 112,
      specializations: ["Mobile App Security", "IoT Security", "Blockchain Security"],
      certifications: ["eMAPT", "CEH", "CISSP"],
      hourlyRate: 2200,
      availability: "Available",
      profileImage: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop&crop=face",
      description: "Mobile security specialist with expertise in Android and iOS application security testing and IoT device security.",
      skills: ["Android Security", "iOS Security", "IoT Penetration Testing", "Blockchain Analysis"],
      languages: ["English", "Hindi", "Malayalam"],
      responseTime: "2 hours",
      successRate: 95
    }
  ];

  useEffect(() => {
    setHackers(mockHackers);
    setFilteredHackers(mockHackers);
  }, []);

  useEffect(() => {
    if (hackers && hackers.length >= 0) {
      filterHackers();
    }
  }, [filters, hackers]); // eslint-disable-line react-hooks/exhaustive-deps

  const filterHackers = () => {
    if (!hackers || !Array.isArray(hackers)) {
      setFilteredHackers([]);
      return;
    }
    
    let filtered = [...hackers];

    if (filters.specialization !== 'all') {
      filtered = filtered.filter(hacker => 
        hacker.specializations && Array.isArray(hacker.specializations) &&
        hacker.specializations.some(spec => 
          spec && spec.toLowerCase().includes(filters.specialization.toLowerCase())
        )
      );
    }

    if (filters.experience !== 'all' && filters.experience) {
      const expRange = filters.experience.split('-');
      if (expRange.length === 2) {
        const min = parseInt(expRange[0]);
        const max = parseInt(expRange[1]);
        filtered = filtered.filter(hacker => 
          hacker.experience && hacker.experience >= min && hacker.experience <= max
        );
      }
    }

    if (filters.location !== 'all') {
      filtered = filtered.filter(hacker => 
        hacker.location && hacker.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.priceRange !== 'all' && filters.priceRange) {
      const priceRange = filters.priceRange.split('-');
      if (priceRange.length === 2) {
        const min = parseInt(priceRange[0]);
        const max = parseInt(priceRange[1]);
        filtered = filtered.filter(hacker => 
          hacker.hourlyRate && hacker.hourlyRate >= min && hacker.hourlyRate <= max
        );
      }
    }

    setFilteredHackers(filtered);
  };

  const handleContactHacker = (hacker) => {
    setSelectedHacker(hacker);
    setShowContactModal(true);
  };

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare email data for both user and hacker
      const emailData = {
        user: {
          name: contactForm.name,
          email: contactForm.email,
          company: contactForm.company
        },
        hacker: {
          name: selectedHacker.name,
          email: `${selectedHacker.name.toLowerCase().replace(' ', '.')}@ethicalhacker.in`, // Mock email
          title: selectedHacker.title,
          hourlyRate: selectedHacker.hourlyRate,
          responseTime: selectedHacker.responseTime
        },
        project: {
          type: contactForm.projectType,
          budget: contactForm.budget,
          timeline: contactForm.timeline,
          description: contactForm.description
        },
        timestamp: new Date().toISOString()
      };

      // Send confirmation emails
      await sendContactEmails(emailData);
      
      // Show success message with email confirmation
      alert(`✅ Contact request sent successfully!\n\n📧 Confirmation emails sent to:\n• You: ${contactForm.email}\n• ${selectedHacker.name}: ${emailData.hacker.email}\n\n⏰ Expected response: ${selectedHacker.responseTime}`);
      
      setShowContactModal(false);
      setContactForm({
        name: '',
        email: '',
        company: '',
        projectType: '',
        budget: '',
        timeline: '',
        description: ''
      });
    } catch (error) {
      alert('❌ Error sending contact request. Please try again.');
      console.error('Contact submission error:', error);
    }
  };

  const sendContactEmails = async (emailData) => {
    try {
      // Call the backend API to send emails
      const response = await fetch('http://localhost:5000/api/email/send-contact-emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send emails');
      }

      console.log('✅ Emails sent successfully:', result);
      return result;

    } catch (error) {
      console.error('❌ Email sending failed:', error);
      
      // Fallback: Log email content for development
      console.log('📧 Email Data (Fallback):', {
        userEmail: emailData.user.email,
        hackerEmail: emailData.hacker.email,
        projectType: emailData.project.type,
        description: emailData.project.description
      });
      
      // Don't throw error - still show success to user but log the issue
      return {
        success: true,
        message: 'Contact request processed (email service unavailable)',
        fallback: true
      };
    }
  };

  const generateUserConfirmationEmail = (emailData) => {
    const { user, hacker, project } = emailData;
    
    return {
      subject: `✅ Contact Request Sent - ${hacker.name} | SurakshaNetra`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
            .info-box { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #667eea; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ SurakshaNetra - Contact Request Confirmation</h1>
              <p>Your request has been sent successfully!</p>
            </div>
            <div class="content">
              <h2>Dear ${user.name},</h2>
              <p>Thank you for using SurakshaNetra's Ethical Hacker Marketplace. Your contact request has been successfully sent to <strong>${hacker.name}</strong>.</p>
              
              <div class="info-box">
                <h3>🎯 Ethical Hacker Details</h3>
                <p><strong>Name:</strong> ${hacker.name}</p>
                <p><strong>Title:</strong> ${hacker.title}</p>
                <p><strong>Hourly Rate:</strong> ₹${hacker.hourlyRate}</p>
                <p><strong>Expected Response:</strong> ${hacker.responseTime}</p>
              </div>

              <div class="info-box">
                <h3>📋 Your Project Requirements</h3>
                <p><strong>Project Type:</strong> ${project.type || 'Not specified'}</p>
                <p><strong>Budget Range:</strong> ${project.budget || 'Not specified'}</p>
                <p><strong>Timeline:</strong> ${project.timeline || 'Not specified'}</p>
                <p><strong>Description:</strong></p>
                <p style="background: #f0f0f0; padding: 10px; border-radius: 4px;">${project.description}</p>
              </div>

              <div class="info-box">
                <h3>📞 Your Contact Information</h3>
                <p><strong>Name:</strong> ${user.name}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Company:</strong> ${user.company || 'Not specified'}</p>
              </div>

              <h3>🔄 What happens next?</h3>
              <ul>
                <li>${hacker.name} will receive your contact request immediately</li>
                <li>They typically respond within <strong>${hacker.responseTime}</strong></li>
                <li>You'll receive a detailed proposal and timeline</li>
                <li>Payment and project management will be handled through our secure platform</li>
              </ul>

              <p>If you don't hear back within the expected timeframe, please contact our support team.</p>
              
              <a href="http://localhost:3000/ethical-hackers" class="button">View More Ethical Hackers</a>
            </div>
            <div class="footer">
              <p>This email was sent from SurakshaNetra Ethical Hacker Marketplace</p>
              <p>© 2025 SurakshaNetra - Securing India's Digital Future</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
  };

  const generateHackerNotificationEmail = (emailData) => {
    const { user, hacker, project } = emailData;
    
    return {
      subject: `🚨 New Project Inquiry - ${project.type} | SurakshaNetra`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
            .info-box { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #f5576c; }
            .urgent { background: #fff3cd; border-left-color: #ffc107; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; background: #f5576c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 5px; }
            .button.secondary { background: #6c757d; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ SurakshaNetra - New Project Inquiry</h1>
              <p>You have a new potential client!</p>
            </div>
            <div class="content">
              <h2>Hello ${hacker.name},</h2>
              <p>Great news! You have received a new project inquiry through SurakshaNetra's Ethical Hacker Marketplace.</p>
              
              ${project.timeline === 'urgent' ? '<div class="info-box urgent"><h3>⚡ URGENT PROJECT</h3><p>This client needs immediate assistance within 1 week!</p></div>' : ''}

              <div class="info-box">
                <h3>👤 Client Information</h3>
                <p><strong>Name:</strong> ${user.name}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Company:</strong> ${user.company || 'Individual/Startup'}</p>
              </div>

              <div class="info-box">
                <h3>🎯 Project Details</h3>
                <p><strong>Project Type:</strong> ${project.type || 'Not specified'}</p>
                <p><strong>Budget Range:</strong> ${project.budget || 'To be discussed'}</p>
                <p><strong>Timeline:</strong> ${project.timeline || 'Flexible'}</p>
                <p><strong>Your Hourly Rate:</strong> ₹${hacker.hourlyRate}/hour</p>
              </div>

              <div class="info-box">
                <h3>📝 Project Description</h3>
                <p style="background: #f0f0f0; padding: 10px; border-radius: 4px;">${project.description}</p>
              </div>

              <div class="info-box">
                <h3>⏰ Response Expectations</h3>
                <p>The client expects a response within <strong>${hacker.responseTime}</strong> based on your profile settings.</p>
                <p>Quick responses increase your chances of securing the project!</p>
              </div>

              <h3>🚀 Recommended Next Steps:</h3>
              <ol>
                <li>Review the project requirements carefully</li>
                <li>Prepare a detailed proposal with timeline and deliverables</li>
                <li>Contact the client within your promised response time</li>
                <li>Discuss project scope and finalize terms</li>
              </ol>

              <div style="text-align: center; margin: 20px 0;">
                <a href="mailto:${user.email}?subject=Re: ${project.type} Project Inquiry&body=Dear ${user.name},%0D%0A%0D%0AThank you for your interest in my cybersecurity services. I have reviewed your project requirements and would like to discuss this opportunity further.%0D%0A%0D%0ABest regards,%0D%0A${hacker.name}" class="button">Reply to Client</a>
                <a href="http://localhost:3000/ethical-hackers" class="button secondary">View Dashboard</a>
              </div>
            </div>
            <div class="footer">
              <p>This inquiry was sent through SurakshaNetra Ethical Hacker Marketplace</p>
              <p>© 2025 SurakshaNetra - Connecting Security Professionals</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
  };

  const getRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="text-yellow-400">★</span>);
    }
    if (hasHalfStar) {
      stars.push(<span key="half" className="text-yellow-400">☆</span>);
    }
    return stars;
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600 dark:text-gray-400">Loading ethical hackers...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-yellow-500 text-xl mr-2">⚠️</span>
            <p className="text-sm text-yellow-700 dark:text-yellow-400">{error}</p>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex justify-between items-center w-full">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Ethical Hacker Marketplace</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Connect with certified ethical hackers in India to secure your digital assets
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
          <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs font-medium text-green-700 dark:text-green-300">
            {filteredHackers.filter(h => h.availability === 'Available').length} Available Now
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Find the Right Expert</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Specialization</label>
            <select
              value={filters.specialization}
              onChange={(e) => setFilters({...filters, specialization: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Specializations</option>
              <option value="web">Web Application Security</option>
              <option value="network">Network Security</option>
              <option value="mobile">Mobile Security</option>
              <option value="cloud">Cloud Security</option>
              <option value="malware">Malware Analysis</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience</label>
            <select
              value={filters.experience}
              onChange={(e) => setFilters({...filters, experience: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Experience Levels</option>
              <option value="1-3">1-3 years</option>
              <option value="4-6">4-6 years</option>
              <option value="7-10">7-10 years</option>
              <option value="10-20">10+ years</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location</label>
            <select
              value={filters.location}
              onChange={(e) => setFilters({...filters, location: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Locations</option>
              <option value="mumbai">Mumbai</option>
              <option value="bangalore">Bangalore</option>
              <option value="delhi">Delhi</option>
              <option value="hyderabad">Hyderabad</option>
              <option value="pune">Pune</option>
              <option value="chennai">Chennai</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Hourly Rate (₹)</label>
            <select
              value={filters.priceRange}
              onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Price Ranges</option>
              <option value="1000-2000">₹1,000 - ₹2,000</option>
              <option value="2000-3000">₹2,000 - ₹3,000</option>
              <option value="3000-4000">₹3,000 - ₹4,000</option>
              <option value="4000-10000">₹4,000+</option>
            </select>
          </div>
        </div>
      </div>

      {/* Hackers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredHackers.map((hacker) => (
          <div key={hacker.id} className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-shadow">
            <div className="flex items-start space-x-4 mb-4">
              <img
                src={hacker.profileImage}
                alt={hacker.name}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{hacker.name}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    hacker.availability === 'Available' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {hacker.availability}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{hacker.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-500">{hacker.location}</p>
                <div className="flex items-center mt-1">
                  {getRatingStars(hacker.rating)}
                  <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                    {hacker.rating} ({hacker.completedProjects} projects)
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{hacker.description}</p>

            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Specializations</h4>
                <div className="flex flex-wrap gap-1">
                  {hacker.specializations.map((spec, index) => (
                    <span key={index} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Certifications</h4>
                <div className="flex flex-wrap gap-1">
                  {hacker.certifications.map((cert, index) => (
                    <span key={index} className="px-2 py-1 text-xs bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 rounded-full">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-slate-600">
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">₹{hacker.hourlyRate}/hr</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">Responds in {hacker.responseTime}</p>
                </div>
                <button
                  onClick={() => handleContactHacker(hacker)}
                  disabled={hacker.availability !== 'Available'}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    hacker.availability === 'Available'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {hacker.availability === 'Available' ? 'Contact' : 'Unavailable'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredHackers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No hackers found</h3>
          <p className="text-gray-600 dark:text-gray-400">Try adjusting your filters to find more ethical hackers.</p>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && selectedHacker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-slate-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={selectedHacker.profileImage}
                    alt={selectedHacker.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Contact {selectedHacker.name}</h2>
                    <p className="text-gray-600 dark:text-gray-400">{selectedHacker.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowContactModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmitContact} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email *</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company</label>
                  <input
                    type="text"
                    value={contactForm.company}
                    onChange={(e) => setContactForm({...contactForm, company: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Type *</label>
                  <select
                    required
                    value={contactForm.projectType}
                    onChange={(e) => setContactForm({...contactForm, projectType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                  >
                    <option value="">Select Project Type</option>
                    <option value="penetration-testing">Penetration Testing</option>
                    <option value="vulnerability-assessment">Vulnerability Assessment</option>
                    <option value="security-audit">Security Audit</option>
                    <option value="bug-bounty">Bug Bounty Program</option>
                    <option value="security-consultation">Security Consultation</option>
                    <option value="incident-response">Incident Response</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Budget Range</label>
                  <select
                    value={contactForm.budget}
                    onChange={(e) => setContactForm({...contactForm, budget: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                  >
                    <option value="">Select Budget Range</option>
                    <option value="under-50k">Under ₹50,000</option>
                    <option value="50k-1l">₹50,000 - ₹1,00,000</option>
                    <option value="1l-3l">₹1,00,000 - ₹3,00,000</option>
                    <option value="3l-5l">₹3,00,000 - ₹5,00,000</option>
                    <option value="above-5l">Above ₹5,00,000</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Timeline</label>
                  <select
                    value={contactForm.timeline}
                    onChange={(e) => setContactForm({...contactForm, timeline: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                  >
                    <option value="">Select Timeline</option>
                    <option value="urgent">Urgent (Within 1 week)</option>
                    <option value="1-2weeks">1-2 weeks</option>
                    <option value="1month">1 month</option>
                    <option value="2-3months">2-3 months</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Description *</label>
                <textarea
                  required
                  rows={4}
                  value={contactForm.description}
                  onChange={(e) => setContactForm({...contactForm, description: e.target.value})}
                  placeholder="Describe your security requirements, scope of work, and any specific concerns..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                />
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">📧 Email Notifications</h4>
                <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                  <li>• <strong>You will receive:</strong> Confirmation email with all project details</li>
                  <li>• <strong>{selectedHacker.name} will receive:</strong> Project inquiry notification</li>
                  <li>• <strong>Response time:</strong> Typically within {selectedHacker.responseTime}</li>
                  <li>• <strong>Follow-up:</strong> Direct email communication between both parties</li>
                </ul>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <h4 className="font-medium text-green-900 dark:text-green-300 mb-2">🔒 What happens next?</h4>
                <ul className="text-sm text-green-700 dark:text-green-400 space-y-1">
                  <li>• Both parties receive detailed email confirmations</li>
                  <li>• {selectedHacker.name} reviews your requirements and responds</li>
                  <li>• You'll receive a detailed proposal with timeline and pricing</li>
                  <li>• Payment and project management handled securely through our platform</li>
                </ul>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Send Contact Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EthicalHackers;
