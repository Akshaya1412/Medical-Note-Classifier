document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyze-btn');
    const textarea = document.getElementById('clinical-note');
    const resultsPanel = document.getElementById('results-panel');
    const analysisOutput = document.getElementById('analysis-output');
    const symptomCountEl = document.getElementById('symptom-count');
    const conditionCountEl = document.getElementById('condition-count');

    analyzeBtn.addEventListener('click', async () => {
        const textToAnalyze = textarea.value.trim();
        if (!textToAnalyze) return;

        // UI Loading State
        const originalBtnHTML = analyzeBtn.innerHTML;
        analyzeBtn.innerHTML = '<span>Processing with AI Model...</span><i class="fa-solid fa-spinner"></i>';
        analyzeBtn.classList.add('loading');
        analyzeBtn.disabled = true;
        
        // Hide previous results
        resultsPanel.style.display = 'none';
        
        try {
            // Mock API delay for effect
            await new Promise(resolve => setTimeout(resolve, 800));

            const response = await fetch('/api/classify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: textToAnalyze })
            });

            if (!response.ok) throw new Error('API Error');

            const data = await response.json();
            displayResults(textToAnalyze, data.entities);

        } catch (error) {
            console.error('An error occurred:', error);
            analysisOutput.innerHTML = `<span style="color: #ef4444;">Error processing the document. Ensure the server is running.</span>`;
            resultsPanel.style.display = 'block';
        } finally {
            // Restore UI state
            analyzeBtn.innerHTML = originalBtnHTML;
            analyzeBtn.classList.remove('loading');
            analyzeBtn.disabled = false;
        }
    });

    function displayResults(originalText, entities) {
        let highlightedText = '';
        let lastIndex = 0;
        let symptoms = 0;
        let conditions = 0;

        // Sort entities by start index to avoid overlapping (handled strictly in backend, but good to ensure here)
        // Note: For simplicity, assuming no overlapping entities.
        
        entities.forEach((entity, index) => {
            // Append text before the entity
            highlightedText += escapeHTML(originalText.substring(lastIndex, entity.start));
            
            // Format the entity span based on type
            const entityType = entity.label.toLowerCase();
            const className = `entity entity-${entityType}`;
            
            if (entityType === 'symptom') symptoms++;
            else if (entityType === 'condition') conditions++;

            highlightedText += `<span class="${className}" data-label="${entity.label}" style="animation-delay: ${index * 0.15}s">${escapeHTML(entity.text)}</span>`;
            
            lastIndex = entity.end;
        });

        // Append remaining text
        highlightedText += escapeHTML(originalText.substring(lastIndex));

        // Update UI Elements
        analysisOutput.innerHTML = highlightedText;
        
        // Count up animation
        animateValue(symptomCountEl, 0, symptoms, 1000);
        animateValue(conditionCountEl, 0, conditions, 1000);

        // Show Results Panel with animation
        resultsPanel.style.display = 'block';
        resultsPanel.style.animation = 'none';
        resultsPanel.offsetHeight; // trigger reflow
        resultsPanel.style.animation = 'fadeInUp 0.6s ease-out backwards';
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
});
