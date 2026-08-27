/**
 * AI Service Abstraction Layer
 * Isolates AI Vision & Conversational AI provider calls (Groq AI: llama-3.2-11b-vision-preview / llama-3.3-70b-versatile)
 * with a transparent Mock fallback mode when MOCK_AI=true or GROQ_API_KEY is unset.
 */

class AIService {
  get isMock() {
    return process.env.MOCK_AI === 'true' || !process.env.GROQ_API_KEY;
  }

  /**
   * Classify waste material category from image input using Groq AI
   * 
   * @param {string} imageUrl - Image URL or local file path
   * @returns {Promise<Object>} { wasteType, confidence, isMockData, provider }
   */
  async classifyWaste(imageUrl) {
    if (this.isMock) {
      return this._mockWasteClassification(imageUrl);
    }

    try {
      const { default: Groq } = await import('groq-sdk');
      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

      const response = await groq.chat.completions.create({
        model: 'llama-3.2-11b-vision-preview',
        messages: [
          {
            role: 'system',
            content:
              'You are an AI environmental waste inspector. Analyze the provided image and classify the primary waste category into EXACTLY ONE of these strings: plastic, paper, metal, organic, glass, e-waste, mixed, unknown. Respond ONLY with valid JSON in this format: {"wasteType": "category", "confidence": 0.95}',
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Classify the waste type in this image:' },
              { type: 'image_url', image_url: { url: imageUrl } },
            ],
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 150,
      });

      const result = JSON.parse(response.choices[0].message.content);
      return {
        wasteType: result.wasteType || 'mixed',
        confidence: Number(result.confidence) || 0.92,
        isMockData: false,
        provider: 'Groq AI (llama-3.2-11b-vision-preview)',
      };
    } catch (error) {
      console.warn(`[AI Vision Error] Groq API call failed: ${error.message}. Falling back to mock data.`);
      return this._mockWasteClassification(imageUrl);
    }
  }

  /**
   * Detect waste bin fill level percentage from image input using Groq AI
   * 
   * @param {string} imageUrl - Image URL or local file path
   * @returns {Promise<Object>} { fillLevel, confidence, status, isMockData, provider }
   */
  async detectFillLevel(imageUrl) {
    if (this.isMock) {
      return this._mockFillLevelDetection(imageUrl);
    }

    try {
      const { default: Groq } = await import('groq-sdk');
      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

      const response = await groq.chat.completions.create({
        model: 'llama-3.2-11b-vision-preview',
        messages: [
          {
            role: 'system',
            content:
              'You are an AI waste bin capacity estimator. Estimate the fill level percentage (0 to 100) of the waste bin shown in the image. Respond ONLY with valid JSON in this format: {"fillLevel": 85, "confidence": 0.90}',
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Estimate the fill percentage of the waste bin in this image:' },
              { type: 'image_url', image_url: { url: imageUrl } },
            ],
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 150,
      });

      const result = JSON.parse(response.choices[0].message.content);
      const fillLevel = Math.min(100, Math.max(0, Number(result.fillLevel) || 50));
      let status = 'empty';
      if (fillLevel > 90) status = 'overflowing';
      else if (fillLevel > 70) status = 'full';
      else if (fillLevel > 30) status = 'partial';

      return {
        fillLevel,
        confidence: Number(result.confidence) || 0.9,
        status,
        isMockData: false,
        provider: 'Groq AI (llama-3.2-11b-vision-preview)',
      };
    } catch (error) {
      console.warn(`[AI Vision Error] Groq API call failed: ${error.message}. Falling back to mock data.`);
      return this._mockFillLevelDetection(imageUrl);
    }
  }

  /**
   * Conversational EcoSmart AI Chatbot Assistant
   * @param {string} message - User query text
   * @param {string} userRole - 'citizen', 'worker', or 'admin'
   * @param {Array} history - Previous message history [{ role, content }]
   */
  async chatAssistant(message, userRole = 'citizen', history = []) {
    if (this.isMock) {
      return this._mockChatResponse(message, userRole);
    }

    try {
      const { default: Groq } = await import('groq-sdk');
      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

      let roleContext = 'citizens learn waste segregation, locate smart bins, submit overflowing bin reports, and earn eco points';
      if (userRole === 'admin') {
        roleContext = 'city administrators manage waste collection, analyze smart bin data, manage routes, assign workers, and schedule dispatches';
      } else if (userRole === 'worker') {
        roleContext = 'field sanitation workers and collection drivers navigate assigned pickup routes, update bin collection statuses, handle overflow tasks, and maintain field safety';
      }

      const systemPrompt =
        `You are EcoSmart AI Assistant, a friendly, highly intelligent, and expert environmental waste assistant. ` +
        `You help ${roleContext}. ` +
        `Answer ANY user question thoroughly, politely, and accurately using clean Markdown formatting. Direct answer only. Do NOT output any internal thinking process or <think> tags.`;

      const formattedMessages = [
        { role: 'system', content: systemPrompt },
        ...(Array.isArray(history) ? history.slice(-6) : []),
        { role: 'user', content: message },
      ];

      // List of supported active Groq chat models to try sequentially
      const candidateModels = [
        'qwen/qwen3.6-27b',
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'groq/compound',
      ];

      let lastError = null;
      for (const modelName of candidateModels) {
        try {
          const response = await groq.chat.completions.create({
            model: modelName,
            messages: formattedMessages,
            max_tokens: 1500,
            temperature: 0.7,
          });

          let replyText = response.choices[0]?.message?.content || '';

          // Strip internal reasoning thinking tags emitted by Qwen/DeepSeek models
          if (replyText.includes('</think>')) {
            replyText = replyText.split('</think>').pop().trim();
          } else if (replyText.includes('<think>')) {
            replyText = replyText.replace(/<think>[\s\S]*$/gi, '').trim();
          } else {
            replyText = replyText.trim();
          }

          if (replyText.length > 0) {
            return {
              reply: replyText,
              isMockData: false,
              provider: `Groq AI (${modelName})`,
            };
          }
        } catch (err) {
          lastError = err;
          console.warn(`[AI Chatbot] Model '${modelName}' failed: ${err.message}. Trying next candidate model...`);
        }
      }

      throw lastError || new Error('All Groq AI models failed');
    } catch (error) {
      console.warn(`[AI Chatbot Error] Groq call failed: ${error.message}. Falling back to smart mock response.`);
      return this._mockChatResponse(message, userRole);
    }
  }

  /**
   * Combined Vision Analysis: Runs waste classification and fill level detection concurrently
   */
  async analyzeReportImage(imageUrl) {
    const [wasteClassification, fillLevelDetection] = await Promise.all([
      this.classifyWaste(imageUrl),
      this.detectFillLevel(imageUrl),
    ]);

    return {
      wasteClassification,
      fillLevelDetection,
    };
  }

  _mockWasteClassification(imageUrl) {
    const categories = ['plastic', 'paper', 'metal', 'organic', 'glass', 'mixed'];
    const index = (imageUrl || '').length % categories.length;
    const selectedCategory = categories[index];

    return {
      wasteType: selectedCategory,
      confidence: 0.92,
      isMockData: true,
      provider: 'Mock Groq AI Service (Development Mode - MOCK_AI=true)',
    };
  }

  _mockFillLevelDetection(imageUrl) {
    const mockFill = 75 + ((imageUrl || '').length % 21) - 5;
    let status = 'partial';
    if (mockFill > 90) status = 'overflowing';
    else if (mockFill > 70) status = 'full';

    return {
      fillLevel: mockFill,
      confidence: 0.88,
      status,
      isMockData: true,
      provider: 'Mock Groq AI Service (Development Mode - MOCK_AI=true)',
    };
  }

  _mockChatResponse(message, userRole = 'citizen') {
    const lower = (message || '').toLowerCase().trim();
    let reply = '';

    // 1. Specific Items Knowledge Base (Pizza boxes, batteries, electronics, bulbs, clothes, tires, oil, paint)
    if (lower.includes('pizza') || lower.includes('grease') || lower.includes('greasy')) {
      reply = `🍕 **Pizza Box Disposal Guidelines**:\n- **Greasy / Oil-Stained Portion**: Place in **Organic / Food Waste** (grease contaminates paper recycling streams).\n- **Clean Cardboard Lid**: Tear off and put in **Paper / Cardboard Recycling**!\n\n💡 *Pro-Tip*: Tear the lid off so you recycle the clean top and compost the oily bottom.`;
    } else if (lower.includes('battery') || lower.includes('batteries') || lower.includes('cell')) {
      reply = `🔋 **Battery Disposal & E-Waste Safety**:\n- **Never** throw batteries into regular trash or household recycling (they pose fire hazards!).\n- Drop lithium/alkaline batteries at dedicated **E-Waste Drop Bins** (Blue markers on **Nearby Bins** map) or local electronics retail recycling kiosks.`;
    } else if (lower.includes('light bulb') || lower.includes('cfl') || lower.includes('fluorescent') || lower.includes('led')) {
      reply = `💡 **Bulb & Lighting Disposal**:\n- **CFL & Fluorescent Tubes**: Contain trace mercury vapor -> handle carefully and deposit at Hazardous E-Waste collection sites.\n- **LED & Incandescent Bulbs**: Wrap safely to prevent glass injury and deposit in designated glass/electronic waste dropoff locations.`;
    } else if (lower.includes('cloth') || lower.includes('fabric') || lower.includes('textile') || lower.includes('garment')) {
      reply = `👕 **Textiles & Clothing Waste**:\n- **Wearable Clothes**: Consider donating to community drives or clothing banks.\n- **Torn / Unusable Fabrics**: Take to textile recycling centers or dropoff collection boxes to prevent landfill overload.`;
    } else if (lower.includes('tire') || lower.includes('tyre') || lower.includes('rubber') || lower.includes('oil') || lower.match(/(paint|chemical)/)) {
      reply = `🛢️ **Hazardous & Heavy Household Waste**:\n- **Used Motor Oil & Paint**: Must be taken to municipal hazardous waste depots.\n- **Rubber Tires**: Tires are recycled separately via tire shredding plants to produce rubberized asphalt and playground turf.`;
    }
    // 2. Schedule, Timing & Pickups
    else if (lower.match(/(schedule|timing|time|when|frequency|truck|pickup time|Sunday|weekend)/i)) {
      reply = `⏰ **Waste Collection Schedule & Timings**:\n- **Residential Neighborhood Bins**: Daily collections between **7:00 AM – 11:00 AM**.\n- **Commercial High-Density Bins**: Bi-daily pickup at **6:00 AM** and **6:00 PM**.\n- **Smart Sensor Priority**: Any bin exceeding **90% capacity** generates automated instant dispatches regardless of routine schedules!`;
    }
    // 3. Sanitation Worker / Field Driver Queries
    else if (lower.match(/(worker|driver|route|routes|task|tasks|assigned|duty|shift|dispatch|vehicle|truck|collection|complete|status update)/i)) {
      reply = `🚚 **Sanitation Driver Guidance**:\n- Open **Assigned Routes** from your navigation sidebar to view optimized step sequence routes.\n- Click **Start Route** when leaving the depot to share real-time GPS tracking.\n- Follow the Leaflet GIS map sequence.\n- After emptying each bin, click **Mark Completed** to reset bin fill level percentage to 0%!`;
    }
    // 4. Waste Reporting / Overflow Reports
    else if (lower.match(/(report|reports|overflow|overflowing|spill|spillover|dirty|full bin|photo|image|camera|upload|citizen report)/i)) {
      if (userRole === 'worker') {
        reply = `📋 **Field Reports Resolution**:\nNavigate to **Field Reports** in your sidebar. Verified citizen reports display exact GPS coordinates and AI vision analysis of overflowing bins. Click **Resolve** after clearing the bin site!`;
      } else {
        reply = `📸 **Reporting Overflowing Bins**:\n1. Click **Report Waste** in the sidebar navigation.\n2. Upload or snap a photo of the overflowing bin.\n3. EcoSmart Groq AI Vision will instantly analyze fill level percentage & material type.\n4. Click **Submit Report** to notify sanitation dispatch!`;
      }
    }
    // 5. Recycling & Recyclable Products Guidelines
    else if (lower.match(/(recycle|recycling|recyclable|recyclables|segregat|plastic|paper|cardboard|glass|metal|organic|e-waste|electronic|hazard|compost|food|product|products|item|items|material|materials)/i)) {
      reply = `♻️ **Common Recyclable Products & Items**:\n- 🥤 **Plastic Products**: Clean PET drinking bottles, HDPE milk jugs, detergent containers, plastic caps.\n- 📦 **Paper & Cardboard**: Corrugated boxes, newspapers, magazines, office paper, clean cardboard cartons.\n- 🍾 **Glass Containers**: Rinse glass juice/soda bottles, sauce jars, food containers.\n- 🥫 **Metal & Aluminum**: Aluminum beverage cans, tin food cans, clean metal lids.\n- 💻 **E-Waste**: Old phones, batteries, chargers, cables, small electronics.\n\n💡 **Tip**: Snap a photo on our **Report Waste** page and Groq AI Vision will classify your waste items automatically!`;
    }
    // 6. Smart Bins & Map Navigation
    else if (lower.match(/(bin|bins|location|locations|map|nearest|find|near|address|gps|fill level|status|capacity)/i)) {
      reply = `📍 **Smart Bins & Map Navigation**:\nHead over to **Nearby Bins** (or **Smart Bins Map**) to view our live OpenStreetMap interface:\n- 🟢 **Green**: Under 30% fill level (empty/partial)\n- 🔵 **Blue**: 30% - 70% capacity\n- 🟧 **Amber**: Over 70% capacity (full)\n- 🔴 **Red**: Over 90% capacity (overflowing - priority pickup)`;
    }
    // 7. Eco Points & Rewards
    else if (lower.match(/(point|points|reward|rewards|score|token|tokens|leaderboard|badge|badges)/i)) {
      reply = `🏆 **Eco-Points & Rewards Program**:\nEvery verified waste report earns you **+50 Eco-Points**! Track your points on your Citizen Dashboard and unlock green community badges as you help keep our city clean.`;
    }
    // 8. Admin & Analytics Queries
    else if (lower.match(/(admin|analytics|stat|stats|overview|users|system|manage|fleet|efficiency)/i)) {
      reply = `📊 **Admin & System Overview**:\nSystem administrators can access aggregate metrics, waste category distributions, worker assignments, and automated TSP route optimization under **Admin Overview** and **Analytics**.`;
    }
    // 9. Greetings & Help
    else if (lower.match(/(hi|hello|hey|greetings|good morning|who are you|what is your name|help|guide|options|features|what can you do)/i)) {
      if (userRole === 'worker') {
        reply = `👋 **Hello Field Worker!** I am your EcoSmart AI Operations Assistant.\n\nI can help you with:\n- 🚚 Checking your assigned collection routes\n- 📦 Finding high-priority overflowing bins\n- 📋 Resolving citizen overflow reports\n- 🛡️ Sanitation safety guidelines & equipment checklists\n\nHow can I assist your shift today?`;
      } else {
        reply = `🤖 **Hello! How can I help you today?**\n\nHere are popular topics you can ask me about:\n1️⃣ **Recycling & Disposal**: *"What to do with pizza boxes or batteries?"*\n2️⃣ **Waste Reporting**: *"How do I submit an overflowing bin report?"*\n3️⃣ **Bin Locations**: *"Where is the nearest smart bin on map?"*\n4️⃣ **Collection Schedules**: *"When are bins collected in my area?"*\n5️⃣ **Eco-Points**: *"How do I earn eco-rewards?"*\n\n💡 *Or type any specific question!*`;
      }
    }
    // 10. Intelligent Dynamic Natural Language Generator for any unhandled new query
    else {
      const stopWords = new Set(['give', 'tell', 'show', 'what', 'where', 'which', 'when', 'your', 'this', 'that', 'with', 'have', 'some', 'more', 'make', 'need', 'like', 'want', 'please', 'know', 'could', 'would', 'should', 'about', 'from', 'into', 'there', 'here', 'can', 'they', 'them', 'does', 'done', 'will', 'how', 'why']);
      const topicWords = lower.replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => w.length > 2 && !stopWords.has(w));
      const topicPhrase = topicWords.length > 0 ? topicWords.join(' ') : message;

      if (userRole === 'worker') {
        reply = `💡 **Worker Operations Guidance on "${topicPhrase}"**:\n- For field route dispatches, navigate to **Assigned Routes**.\n- To inspect overflowing bin capacities, check your **Smart Bins Map**.\n- For emergency assistance or equipment support, contact city sanitation dispatch or ask me for safety procedures!`;
      } else if (userRole === 'admin') {
        reply = `💡 **Admin Management Insights on "${topicPhrase}"**:\n- Access **Analytics & Overview** to track real-time bin metrics and system utilization.\n- Manage worker route dispatches under **Manage Routes**.\n- Review citizen reports and AI classification confidences in **Review Reports**.`;
      } else {
        reply = `💡 **EcoSmart Guide on "${topicPhrase}"**:\n- **Disposal & Segregation**: Segregate waste into Dry Recyclables (Plastic, Paper, Glass), Wet Organic (Food Scraps), and E-Waste.\n- **Report Issues**: Take a photo of any waste issue on our **Report Waste** page for instant AI classification.\n- **Find Facilities**: View real-time bin statuses on our **Nearby Bins** map.\n\nNeed specific help with **"${topicPhrase}"**? Feel free to ask more details!`;
      }
    }

    return {
      reply,
      isMockData: true,
      provider: 'Mock AI Chatbot (Development Mode - MOCK_AI=true)',
    };
  }
}

export default new AIService();
