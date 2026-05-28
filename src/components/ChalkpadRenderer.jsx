import React, { useEffect, useState, useRef } from 'react';

function ChalkpadRenderer({ pageName, onViewChange }) {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);

  // Define global redirect interceptor so compiled scripts trigger React state change
  useEffect(() => {
    window.handleChalkpadRedirect = (url) => {
      console.log("Intercepted script redirect:", url);
      if (!url || typeof url !== 'string') return;
      
      const lowerUrl = url.toLowerCase();
      if (lowerUrl.includes('logout') || lowerUrl.includes('loginmanager/load')) {
        onViewChange('login');
      } else if (lowerUrl.includes('studentdetails') || lowerUrl.includes('myinfopersonal')) {
        onViewChange('myinfopersonal');
      } else if (lowerUrl.includes('parentsinfo')) {
        onViewChange('parentsinfo');
      } else if (lowerUrl.includes('studentperformance') || lowerUrl.includes('performance')) {
        onViewChange('performance');
      } else if (lowerUrl.includes('communication') || lowerUrl.includes('staffinbox') || lowerUrl.includes('inbox')) {
        onViewChange('communication');
      } else if (lowerUrl.includes('main') || lowerUrl.includes('homepage') || lowerUrl.includes('dashboardfeed') || url === '/' || lowerUrl.match(/^https?:\/\/[^/]+\/?$/)) {
        onViewChange('homepage');
      }
      // Silently ignore unimplemented pages
    };

    return () => {
      delete window.handleChalkpadRedirect;
    };
  }, [onViewChange]);

  useEffect(() => {
    setLoading(true);
    fetch(`/pages/${pageName}.html`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to load page: ${res.statusText}`);
        }
        return res.text();
      })
      .then(text => {
        // Sanitize the HTML string to intercept script redirects
        let sanitized = text;

        // 1. Intercept script-based redirects (window.location = X; -> window.handleChalkpadRedirect(X);)
        sanitized = sanitized.replace(/window\.location\s*=\s*([^;]+);/g, 'window.handleChalkpadRedirect($1);');
        sanitized = sanitized.replace(/window\.location\.href\s*=\s*([^;]+);/g, 'window.handleChalkpadRedirect($1);');
        sanitized = sanitized.replace(/location\.href\s*=\s*([^;]+);/g, 'window.handleChalkpadRedirect($1);');

        // 2. Intercept checkInactive AJAX call which logs out unauthorized users
        sanitized = sanitized.replace(/\$\.ajax\s*\(\{\s*url:\s*['"][^'"]*checkInactive['"][\s\S]*?\}\);/g, '/* Intercepted checkInactive */');
        
        // 3. Intercept global AJAX error redirecting to login on 401
        sanitized = sanitized.replace(/\$\(document\)\.ajaxError[\s\S]*?\}\);/g, '/* Intercepted ajaxError */');

        // 4. Prevent forms from submitting to the real server domain
        sanitized = sanitized.replace(/action="https:\/\/cuiet\.codebrigade\.in\/[^"]*"/gi, 'action=""');

        // 5. Convert relative image paths to point to absolute university server domain so photos load successfully
        sanitized = sanitized.replace(/url\(['"](?:\.\.\/)*images\/([^'"]+)['"]\)/gi, "url('https://cuiet.codebrigade.in/images/$1')");
        sanitized = sanitized.replace(/src=['"](?:\.\.\/)*images\/([^'"]+)['"]/gi, "src='https://cuiet.codebrigade.in/images/$1'");

        setHtml(sanitized);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setHtml(`<div style="padding: 50px; text-align: center; color: red;"><h3>Error loading page: ${pageName}</h3><p>${err.message}</p></div>`);
        setLoading(false);
      });
  }, [pageName]);

  useEffect(() => {
    if (loading || !containerRef.current) return;

    const container = containerRef.current;

    // Parse the html and extract inline scripts to run them
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Copy body attributes to the actual document.body to preserve original background images/colors
    const actualBody = document.body;
    while (actualBody.attributes.length > 0) {
      actualBody.removeAttribute(actualBody.attributes[0].name);
    }
    Array.from(doc.body.attributes).forEach(attr => {
      actualBody.setAttribute(attr.name, attr.value);
    });

    const scripts = doc.querySelectorAll('script');

    // Run custom/inline scripts in the page
    scripts.forEach(oldScript => {
      // Skip preloaded vendor scripts from index.html
      const src = oldScript.getAttribute('src');
      if (src && (
        src.includes('jquery.min.js') ||
        src.includes('jquery.simplemodal.js') ||
        src.includes('jquery.form.js') ||
        src.includes('socket.io.min.js') ||
        src.includes('guiders-1.2.3.js') ||
        src.includes('jquery.watermark.min.js') ||
        src.includes('tipsy.js') ||
        src.includes('moment.js') ||
        src.includes('pikaday.js') ||
        src.includes('jquery.qtip.js') ||
        src.includes('platform.js')
      )) {
        return; // Skip preloaded
      }

      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach(attr => {
        newScript.setAttribute(attr.name, attr.value);
      });
      
      if (src) {
        newScript.src = src;
      } else {
        newScript.textContent = oldScript.textContent;
      }

      try {
        document.body.appendChild(newScript);
        document.body.removeChild(newScript);
      } catch (err) {
        console.warn('Script execution error (ignored):', err.message);
      }
    });

    // Intercept form submissions
    const forms = container.querySelectorAll('form');
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Login Flow - validate against .env credentials, then send OTP
        if (pageName === 'login') {
          const username = container.querySelector('#txtUsername')?.value;
          const password = container.querySelector('#txtPassword')?.value;
          
          const envRoll = import.meta.env.VITE_ROLL_NUMBER;
          const envPass = import.meta.env.VITE_PASSWORD;
          
          if (username === envRoll && password === envPass) {
            console.log("Credentials valid, sending OTP...");
            fetch('/api/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' } })
              .then(res => res.json())
              .then(data => {
                if (data.success) {
                  console.log("OTP sent to:", data.maskedEmail);
                  window.__otpMaskedEmail = data.maskedEmail;
                  window.__otpToken = data.token;
                  onViewChange('otp');
                } else {
                  alert('Failed to send OTP: ' + (data.error || 'Unknown error'));
                }
              })
              .catch(err => {
                console.error('OTP send error:', err);
                alert('Failed to send OTP. Make sure the server is running and SMTP is configured.');
              });
          } else {
            alert('Invalid Roll Number or Password. Please try again.');
          }
          return;
        }

        // OTP Flow - verify against real OTP via API (with signed token)
        if (pageName === 'otp') {
          const otpInput = container.querySelector('#otpInput') || container.querySelector('input[name="otp"]') || container.querySelector('input[type="text"]');
          const otpValue = otpInput?.value || '';
          if (otpValue.length === 4 && /^\d{4}$/.test(otpValue)) {
            fetch('/api/verify-otp', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ otp: otpValue, token: window.__otpToken }),
            })
              .then(res => res.json())
              .then(data => {
                if (data.success) {
                  console.log('OTP verified successfully');
                  window.__otpToken = null;
                  onViewChange('homepage');
                } else {
                  alert(data.error || 'Invalid OTP. Please try again.');
                }
              })
              .catch(err => {
                console.error('OTP verify error:', err);
                alert('Failed to verify OTP. Please try again.');
              });
          } else {
            alert('Please enter a valid 4-digit OTP.');
          }
          return;
        }

        // Mock generic form submissions
        alert('Action submitted successfully in clone mode!');
      });
    });

    // Intercept manual clicks on anchor tags
    const handleLinkClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      // Skip relative hash page jumps or javascript function links
      if (href.startsWith('#') || href.startsWith('javascript:')) {
        return;
      }

      e.preventDefault();

      const lowerHref = href.toLowerCase();

      if (lowerHref.includes('logout') || lowerHref.includes('loginmanager/logout') || lowerHref.includes('loginmanager/load')) {
        onViewChange('login');
      } else if (lowerHref.includes('studentdetails') || lowerHref.includes('myinfopersonal')) {
        onViewChange('myinfopersonal');
      } else if (lowerHref.includes('parentsinfo')) {
        onViewChange('parentsinfo');
      } else if (lowerHref.includes('studentperformance') || lowerHref.includes('performance')) {
        onViewChange('performance');
      } else if (lowerHref.includes('communication') || lowerHref.includes('staffinbox') || lowerHref.includes('inbox')) {
        onViewChange('communication');
      } else if (lowerHref.includes('main') || lowerHref.includes('homepage') || lowerHref.includes('dashboardfeed') || href === '/' || lowerHref.match(/^https?:\/\/[^/]+\/?$/)) {
        onViewChange('homepage');
      }
      // Silently ignore clicks on unimplemented pages
    };

    container.addEventListener('click', handleLinkClick);
    return () => {
      container.removeEventListener('click', handleLinkClick);
    };
  }, [html, loading, pageName, onViewChange]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#0b0f19',
        color: '#f3f4f6',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(99, 102, 241, 0.1)',
          borderTop: '4px solid #6366f1',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }} />
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}} />
        <h3>Loading Chalkpad Pro Clone...</h3>
        <p style={{ color: '#9ca3af', marginTop: '8px' }}>Rendering college portal layout</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

export default ChalkpadRenderer;
