// Global variables
let currentSection = 'dashboard';
let currentModule = null;
let testInProgress = false;
let currentTest = null;
let currentQuestionIndex = 0;
let userAnswers = [];
let testTimer = null;
let studyTime = 0;
let studyTimer = null;

// Learning progress tracking
let learningProgress = {
    cloudConcepts: {
        completed: [],
        total: 4
    },
    coreServices: {
        completed: [],
        total: 5
    },
    security: {
        completed: [],
        total: 4
    },
    testsCompleted: [],
    overallProgress: 0
};

// Load progress from localStorage
function loadProgress() {
    const saved = localStorage.getItem('az900-progress');
    if (saved) {
        learningProgress = JSON.parse(saved);
        updateProgressDisplay();
    }
}

// Save progress to localStorage
function saveProgress() {
    localStorage.setItem('az900-progress', JSON.stringify(learningProgress));
    updateProgressDisplay();
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    loadProgress();
    initializeNavigation();
    initializeModals();
    startStudyTimer();
});

// Navigation functionality
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const sectionCards = document.querySelectorAll('.section-card');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetSection = item.dataset.section;
            showSection(targetSection);
        });
    });

    sectionCards.forEach(card => {
        card.addEventListener('click', () => {
            const targetSection = card.dataset.target;
            showSection(targetSection);
        });
    });
}

function showSection(sectionId) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === sectionId) {
            item.classList.add('active');
        }
    });

    // Update content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
        }
    });

    currentSection = sectionId;
}

// Modal functionality
function initializeModals() {
    const modal = document.getElementById('learning-modal');
    const closeBtn = document.querySelector('.close');
    const moduleCards = document.querySelectorAll('.module-card');

    moduleCards.forEach(card => {
        card.addEventListener('click', () => {
            const moduleId = card.dataset.module;
            const isLocked = false; //card.querySelector('.fa-lock');

            if (!isLocked) {
                openLearningModule(moduleId);
            }
        });
    });

    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

function openLearningModule(moduleId) {
    const modal = document.getElementById('learning-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    currentModule = moduleId;

    const moduleContent = getModuleContent(moduleId);
    modalTitle.textContent = moduleContent.title;
    modalBody.innerHTML = moduleContent.content;

    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('learning-modal').style.display = 'none';
    currentModule = null;
}

function completeModule() {
    if (!currentModule) return;

    // Mark module as completed
    const section = getSectionFromModule(currentModule);
    if (section && !learningProgress[section].completed.includes(currentModule)) {
        learningProgress[section].completed.push(currentModule);
        saveProgress();

        // Unlock next module
        unlockNextModule(currentModule);

        // Show completion message
        showNotification('Module completed! Great job!', 'success');
    }

    closeModal();
}

// Advanced concepts functionality
function showAdvanced(moduleId) {
    const advancedModal = document.getElementById('advanced-modal');
    const advancedTitle = document.getElementById('advanced-modal-title');
    const advancedBody = document.getElementById('advanced-modal-body');
    
    const advancedContent = getAdvancedContent(moduleId);
    
    advancedTitle.textContent = advancedContent.title;
    advancedBody.innerHTML = advancedContent.content;
    
    advancedModal.style.display = 'block';
}

function closeAdvancedModal() {
    document.getElementById('advanced-modal').style.display = 'none';
}

function bookmarkAdvanced() {
    const bookmarked = JSON.parse(localStorage.getItem('az900-bookmarks') || '[]');
    const currentTitle = document.getElementById('advanced-modal-title').textContent;
    
    if (!bookmarked.includes(currentTitle)) {
        bookmarked.push(currentTitle);
        localStorage.setItem('az900-bookmarks', JSON.stringify(bookmarked));
        showNotification('Advanced concept bookmarked for review!', 'success');
    } else {
        showNotification('This concept is already bookmarked.', 'info');
    }
}

function getAdvancedContent(moduleId) {
    const advancedConcepts = {
        'cloud-basics': {
            title: 'Advanced Cloud Computing Concepts',
            content: `
                <div class="advanced-concept">
                    <h3>Cloud Computing Architecture Patterns</h3>
                    
                    <div class="diagram-container">
                        <h5>Multi-Tenant Cloud Architecture</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                                    <polygon points="0 0, 10 3.5, 0 7" fill="#0078d4" />
                                </marker>
                            </defs>
                            
                            <!-- Physical Infrastructure Layer -->
                            <rect x="50" y="320" width="700" height="60" class="diagram-layer iaas" />
                            <text x="400" y="345" class="diagram-text">Physical Infrastructure (Servers, Storage, Network)</text>
                            
                            <!-- Hypervisor Layer -->
                            <rect x="80" y="270" width="640" height="40" class="diagram-layer paas" />
                            <text x="400" y="295" class="diagram-text">Hypervisor / Container Runtime</text>
                            
                            <!-- Tenant 1 -->
                            <rect x="120" y="180" width="150" height="80" class="diagram-node" />
                            <text x="195" y="225" class="diagram-text">Tenant 1</text>
                            <text x="195" y="240" class="diagram-text">Virtual Machines</text>
                            
                            <!-- Tenant 2 -->
                            <rect x="320" y="180" width="150" height="80" class="diagram-node" />
                            <text x="395" y="225" class="diagram-text">Tenant 2</text>
                            <text x="395" y="240" class="diagram-text">Containers</text>
                            
                            <!-- Tenant 3 -->
                            <rect x="520" y="180" width="150" height="80" class="diagram-node" />
                            <text x="595" y="225" class="diagram-text">Tenant 3</text>
                            <text x="595" y="240" class="diagram-text">Serverless Functions</text>
                            
                            <!-- Isolation Boundaries -->
                            <rect x="110" y="170" width="170" height="100" fill="none" stroke="#28a745" stroke-width="2" stroke-dasharray="5,5" />
                            <rect x="310" y="170" width="170" height="100" fill="none" stroke="#28a745" stroke-width="2" stroke-dasharray="5,5" />
                            <rect x="510" y="170" width="170" height="100" fill="none" stroke="#28a745" stroke-width="2" stroke-dasharray="5,5" />
                            
                            <!-- Network Isolation -->
                            <text x="400" y="140" class="diagram-text" style="font-size: 14px; font-weight: bold;">Software-Defined Network Isolation</text>
                            
                            <!-- Users -->
                            <circle cx="195" cy="80" r="30" class="diagram-node" />
                            <text x="195" y="85" class="diagram-text">User A</text>
                            
                            <circle cx="395" cy="80" r="30" class="diagram-node" />
                            <text x="395" y="85" class="diagram-text">User B</text>
                            
                            <circle cx="595" cy="80" r="30" class="diagram-node" />
                            <text x="595" y="85" class="diagram-text">User C</text>
                            
                            <!-- Connection Lines -->
                            <line x1="195" y1="110" x2="195" y2="180" class="diagram-arrow" />
                            <line x1="395" y1="110" x2="395" y2="180" class="diagram-arrow" />
                            <line x1="595" y1="110" x2="595" y2="180" class="diagram-arrow" />
                            
                        </svg>
                        <div class="diagram-legend">
                            <div class="legend-item">
                                <div class="legend-color" style="background: #e8f5e8; border: 1px solid #28a745;"></div>
                                <span>Isolation Boundary</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color" style="background: #fff3cd; border: 1px solid #ffc107;"></div>
                                <span>Hypervisor Layer</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color" style="background: #f8d7da; border: 1px solid #dc3545;"></div>
                                <span>Physical Infrastructure</span>
                            </div>
                        </div>
                    </div>
                    
                    <h4>Multi-Tenancy & Resource Isolation</h4>
                    <p>Understanding how cloud providers ensure security and performance isolation between customers:</p>
                    <ul>
                        <li><strong>Hypervisor-based isolation:</strong> Virtual machines provide strong isolation through hardware virtualization</li>
                        <li><strong>Container-based isolation:</strong> Lighter weight but with shared kernel considerations</li>
                        <li><strong>Network isolation:</strong> Software-defined networking creates virtual network boundaries</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Key Insight:</strong> Azure uses both hypervisor and container technologies to provide different levels of isolation based on service requirements.
                    </div>
                    
                    <div class="diagram-container">
                        <h5>Elasticity vs Scalability Visualization</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 300" xmlns="http://www.w3.org/2000/svg">
                            <!-- Scalability (Manual) -->
                            <text x="150" y="30" class="diagram-text" style="font-size: 16px; font-weight: bold;">Scalability (Manual)</text>
                            
                            <rect x="50" y="50" width="60" height="40" class="diagram-node" />
                            <text x="80" y="75" class="diagram-text">Server 1</text>
                            
                            <rect x="130" y="50" width="60" height="40" class="diagram-node" />
                            <text x="160" y="75" class="diagram-text">Server 2</text>
                            
                            <rect x="210" y="50" width="60" height="40" class="diagram-node" stroke-dasharray="5,5" />
                            <text x="240" y="75" class="diagram-text">Server 3</text>
                            <text x="240" y="85" class="diagram-text">(Added)</text>
                            
                            <!-- Load increase arrow -->
                            <path d="M 80 120 Q 120 140 160 120" fill="none" stroke="#dc3545" stroke-width="2" marker-end="url(#arrowhead)" />
                            <text x="120" y="150" class="diagram-text">Load Increase</text>
                            
                            <!-- Elasticity (Automatic) -->
                            <text x="550" y="30" class="diagram-text" style="font-size: 16px; font-weight: bold;">Elasticity (Automatic)</text>
                            
                            <rect x="450" y="50" width="60" height="40" class="diagram-node" />
                            <text x="480" y="70" class="diagram-text">Instance</text>
                            <text x="480" y="82" class="diagram-text">Pool</text>
                            
                            <!-- Auto-scaling arrows -->
                            <path d="M 520 70 Q 560 50 600 70" fill="none" stroke="#28a745" stroke-width="2" marker-end="url(#arrowhead)" />
                            <path d="M 600 70 Q 560 90 520 70" fill="none" stroke="#ffc107" stroke-width="2" marker-end="url(#arrowhead)" />
                            
                            <text x="560" y="45" class="diagram-text" style="fill: #28a745;">Scale Out</text>
                            <text x="560" y="105" class="diagram-text" style="fill: #ffc107;">Scale In</text>
                            
                            <rect x="620" y="50" width="80" height="40" class="diagram-node" />
                            <text x="660" y="70" class="diagram-text">Auto-Scale</text>
                            <text x="660" y="82" class="diagram-text">Controller</text>
                            
                            <!-- Demand curve -->
                            <text x="400" y="180" class="diagram-text" style="font-size: 14px; font-weight: bold;">Demand Over Time</text>
                            <path d="M 100 220 Q 200 190 300 220 Q 400 250 500 200 Q 600 180 700 210" 
                                  fill="none" stroke="#0078d4" stroke-width="3" />
                            <text x="400" y="280" class="diagram-text">Time →</text>
                        </svg>
                    </div>
                    
                    <h4>Elasticity vs. Scalability</h4>
                    <p>While often used interchangeably, these concepts have distinct meanings:</p>
                    <ul>
                        <li><strong>Scalability:</strong> The ability to handle increased load by adding resources</li>
                        <li><strong>Elasticity:</strong> The automatic scaling up and down based on demand</li>
                    </ul>
                    
                    <h4>Cloud Economics & FinOps</h4>
                    <div class="tip">
                        <strong>Advanced Cost Optimization:</strong> Understanding Reserved Instances, Spot Pricing, and Azure Hybrid Benefits can reduce costs by 30-60%.
                    </div>
                    
                    <h4>Latency Considerations</h4>
                    <ul>
                        <li><strong>Edge computing:</strong> Moving computation closer to data sources</li>
                        <li><strong>Content Delivery Networks (CDN):</strong> Geographic distribution of static content</li>
                        <li><strong>Azure availability zones:</strong> Low-latency connections within regions</li>
                    </ul>
                    
                    <div class="warning">
                        <strong>Common Misconception:</strong> "The cloud is always faster" - Network latency and geographic distance still matter significantly.
                    </div>
                </div>
            `
        },
        
        'service-models': {
            title: 'Advanced Service Models & Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Deep Dive into Service Models</h3>
                    
                    <div class="diagram-container">
                        <h5>Cloud Service Models Stack</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
                            <!-- SaaS Layer -->
                            <rect x="100" y="50" width="600" height="80" class="diagram-layer saas" />
                            <text x="400" y="80" class="diagram-text" style="font-size: 18px; font-weight: bold;">Software as a Service (SaaS)</text>
                            <text x="200" y="105" class="diagram-text">Microsoft 365</text>
                            <text x="320" y="105" class="diagram-text">Dynamics 365</text>
                            <text x="440" y="105" class="diagram-text">Salesforce</text>
                            <text x="560" y="105" class="diagram-text">Gmail</text>
                            
                            <!-- PaaS Layer -->
                            <rect x="100" y="150" width="600" height="80" class="diagram-layer paas" />
                            <text x="400" y="180" class="diagram-text" style="font-size: 18px; font-weight: bold;">Platform as a Service (PaaS)</text>
                            <text x="200" y="205" class="diagram-text">App Service</text>
                            <text x="320" y="205" class="diagram-text">Azure Functions</text>
                            <text x="440" y="205" class="diagram-text">SQL Database</text>
                            <text x="560" y="205" class="diagram-text">Kubernetes</text>
                            
                            <!-- IaaS Layer -->
                            <rect x="100" y="250" width="600" height="80" class="diagram-layer iaas" />
                            <text x="400" y="280" class="diagram-text" style="font-size: 18px; font-weight: bold;">Infrastructure as a Service (IaaS)</text>
                            <text x="200" y="305" class="diagram-text">Virtual Machines</text>
                            <text x="320" y="305" class="diagram-text">Storage</text>
                            <text x="440" y="305" class="diagram-text">Networking</text>
                            <text x="560" y="305" class="diagram-text">Load Balancers</text>
                            
                            <!-- Physical Infrastructure -->
                            <rect x="100" y="350" width="600" height="80" class="diagram-layer" style="fill: #e0e0e0; stroke: #666;" />
                            <text x="400" y="380" class="diagram-text" style="font-size: 18px; font-weight: bold;">Physical Infrastructure</text>
                            <text x="200" y="405" class="diagram-text">Servers</text>
                            <text x="320" y="405" class="diagram-text">Storage</text>
                            <text x="440" y="405" class="diagram-text">Network Hardware</text>
                            <text x="560" y="405" class="diagram-text">Datacenters</text>
                            
                            <!-- Responsibility Arrows -->
                            <text x="50" y="90" class="diagram-text" style="font-size: 12px; transform: rotate(-90deg); transform-origin: 50px 90px;">Customer Responsibility</text>
                            <text x="750" y="390" class="diagram-text" style="font-size: 12px; transform: rotate(-90deg); transform-origin: 750px 390px;">Microsoft Responsibility</text>
                            
                            <!-- Abstraction Level -->
                            <path d="M 50 450 L 50 50" stroke="#6f42c1" stroke-width="3" marker-end="url(#arrowhead)" />
                            <text x="20" y="250" class="diagram-text" style="font-size: 12px; transform: rotate(-90deg); transform-origin: 20px 250px;">Higher Abstraction</text>
                        </svg>
                        
                        <div class="diagram-legend">
                            <div class="legend-item">
                                <div class="legend-color" style="background: #e8f5e8;"></div>
                                <span>SaaS - Ready to use applications</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color" style="background: #fff3cd;"></div>
                                <span>PaaS - Development platform</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color" style="background: #f8d7da;"></div>
                                <span>IaaS - Virtual infrastructure</span>
                            </div>
                        </div>
                    </div>
                    
                    <h4>Infrastructure as a Service (IaaS) - Advanced Concepts</h4>
                    <ul>
                        <li><strong>Bare metal servers:</strong> Direct hardware access for performance-critical applications</li>
                        <li><strong>Custom virtual machine images:</strong> Golden images and Infrastructure as Code</li>
                        <li><strong>Network virtualization:</strong> Software-defined networking (SDN) and micro-segmentation</li>
                    </ul>
                    
                    <div class="diagram-container">
                        <h5>Microservices Architecture on PaaS</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
                            <!-- API Gateway -->
                            <rect x="50" y="180" width="120" height="50" class="diagram-node" />
                            <text x="110" y="210" class="diagram-text">API Gateway</text>
                            
                            <!-- Microservices -->
                            <rect x="250" y="100" width="100" height="40" class="diagram-node" />
                            <text x="300" y="125" class="diagram-text">User Service</text>
                            
                            <rect x="250" y="160" width="100" height="40" class="diagram-node" />
                            <text x="300" y="185" class="diagram-text">Order Service</text>
                            
                            <rect x="250" y="220" width="100" height="40" class="diagram-node" />
                            <text x="300" y="245" class="diagram-text">Payment Service</text>
                            
                            <rect x="250" y="280" width="100" height="40" class="diagram-node" />
                            <text x="300" y="305" class="diagram-text">Inventory Service</text>
                            
                            <!-- Databases -->
                            <rect x="450" y="100" width="80" height="40" class="diagram-layer paas" />
                            <text x="490" y="125" class="diagram-text">User DB</text>
                            
                            <rect x="450" y="160" width="80" height="40" class="diagram-layer paas" />
                            <text x="490" y="185" class="diagram-text">Order DB</text>
                            
                            <rect x="450" y="220" width="80" height="40" class="diagram-layer paas" />
                            <text x="490" y="245" class="diagram-text">Payment DB</text>
                            
                            <rect x="450" y="280" width="80" height="40" class="diagram-layer paas" />
                            <text x="490" y="305" class="diagram-text">Inventory DB</text>
                            
                            <!-- Message Queue -->
                            <rect x="600" y="180" width="100" height="50" class="diagram-layer saas" />
                            <text x="650" y="210" class="diagram-text">Service Bus</text>
                            
                            <!-- Connections -->
                            <line x1="170" y1="205" x2="250" y2="120" class="diagram-arrow" />
                            <line x1="170" y1="205" x2="250" y2="180" class="diagram-arrow" />
                            <line x1="170" y1="205" x2="250" y2="240" class="diagram-arrow" />
                            <line x1="170" y1="205" x2="250" y2="300" class="diagram-arrow" />
                            
                            <line x1="350" y1="120" x2="450" y2="120" class="diagram-arrow" />
                            <line x1="350" y1="180" x2="450" y2="180" class="diagram-arrow" />
                            <line x1="350" y1="240" x2="450" y2="240" class="diagram-arrow" />
                            <line x1="350" y1="300" x2="450" y2="300" class="diagram-arrow" />
                            
                            <line x1="350" y1="180" x2="600" y2="205" class="data-flow" />
                            <line x1="350" y1="240" x2="600" y2="205" class="data-flow" />
                            
                        </svg>
                    </div>
                    
                    <div class="code-example">
Azure Resource Manager Template Example:
{
  "resources": [{
    "type": "Microsoft.Compute/virtualMachines",
    "apiVersion": "2021-03-01",
    "properties": {
      "hardwareProfile": {
        "vmSize": "Standard_DS2_v2"
      }
    }
  }]
}
                    </div>
                    
                    <h4>Platform as a Service (PaaS) - Advanced Patterns</h4>
                    <ul>
                        <li><strong>Microservices architecture:</strong> Container orchestration with Azure Kubernetes Service</li>
                        <li><strong>Serverless computing:</strong> Event-driven architecture with Azure Functions</li>
                        <li><strong>Database PaaS:</strong> Managed databases with automatic scaling and backup</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>PaaS Decision Matrix:</strong> Choose PaaS when you want to focus on application logic rather than infrastructure management.
                    </div>
                    
                    <h4>Software as a Service (SaaS) - Integration Patterns</h4>
                    <ul>
                        <li><strong>API-first architecture:</strong> RESTful APIs and webhooks for integration</li>
                        <li><strong>Single Sign-On (SSO):</strong> Identity federation with Azure Active Directory</li>
                        <li><strong>Data portability:</strong> Export capabilities and vendor lock-in considerations</li>
                    </ul>
                    
                    <h4>Emerging Models</h4>
                    <div class="tip">
                        <strong>Function as a Service (FaaS):</strong> Event-driven, pay-per-execution model that's gaining popularity for specific use cases.
                    </div>
                </div>
            `
        },
        
        'deployment-models': {
            title: 'Advanced Cloud Deployment Strategies',
            content: `
                <div class="advanced-concept">
                    <h3>Sophisticated Deployment Models</h3>
                    
                    <div class="diagram-container">
                        <h5>Cloud Deployment Models Comparison</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
                            <!-- Public Cloud -->
                            <rect x="50" y="50" width="150" height="120" class="diagram-layer saas" />
                            <text x="125" y="75" class="diagram-text" style="font-weight: bold;">Public Cloud</text>
                            <text x="125" y="95" class="diagram-text">Azure</text>
                            <text x="125" y="110" class="diagram-text">AWS</text>
                            <text x="125" y="125" class="diagram-text">Google Cloud</text>
                            
                            <circle cx="125" cy="145" r="15" class="cloud-icon" />
                            <text x="125" y="150" class="diagram-text" style="font-size: 10px; fill: white;">Cloud</text>
                            
                            <!-- Private Cloud -->
                            <rect x="250" y="50" width="150" height="120" class="diagram-layer iaas" />
                            <text x="325" y="75" class="diagram-text" style="font-weight: bold;">Private Cloud</text>
                            <text x="325" y="95" class="diagram-text">On-premises</text>
                            <text x="325" y="110" class="diagram-text">Dedicated</text>
                            <text x="325" y="125" class="diagram-text">Single Tenant</text>
                            
                            <rect x="315" y="135" width="20" height="15" class="security-shield" />
                            
                            <!-- Hybrid Cloud -->
                            <rect x="450" y="50" width="150" height="120" class="diagram-layer paas" />
                            <text x="525" y="75" class="diagram-text" style="font-weight: bold;">Hybrid Cloud</text>
                            <text x="525" y="95" class="diagram-text">Public + Private</text>
                            <text x="525" y="110" class="diagram-text">Data Integration</text>
                            <text x="525" y="125" class="diagram-text">Workload Portability</text>
                            
                            <!-- Connection lines for hybrid -->
                            <line x1="450" y1="110" x2="400" y2="110" class="data-flow" />
                            <line x1="450" y1="110" x2="200" y2="110" class="data-flow" />
                            
                            <!-- Community Cloud -->
                            <rect x="300" y="200" width="150" height="100" class="diagram-layer" style="fill: #e3f2fd; stroke: #1976d2;" />
                            <text x="375" y="225" class="diagram-text" style="font-weight: bold;">Community Cloud</text>
                            <text x="375" y="245" class="diagram-text">Shared Infrastructure</text>
                            <text x="375" y="260" class="diagram-text">Common Requirements</text>
                            <text x="375" y="275" class="diagram-text">Gov/Healthcare/Finance</text>
                            
                            <!-- Characteristics -->
                            <text x="400" y="350" class="diagram-text" style="font-size: 16px; font-weight: bold;">Key Characteristics</text>
                            
                            <!-- Public characteristics -->
                            <text x="125" y="380" class="diagram-text" style="font-size: 11px;">• Cost effective</text>
                            <text x="125" y="395" class="diagram-text" style="font-size: 11px;">• High scalability</text>
                            <text x="125" y="410" class="diagram-text" style="font-size: 11px;">• No maintenance</text>
                            <text x="125" y="425" class="diagram-text" style="font-size: 11px;">• Shared resources</text>
                            
                            <!-- Private characteristics -->
                            <text x="325" y="380" class="diagram-text" style="font-size: 11px;">• High security</text>
                            <text x="325" y="395" class="diagram-text" style="font-size: 11px;">• Full control</text>
                            <text x="325" y="410" class="diagram-text" style="font-size: 11px;">• Compliance</text>
                            <text x="325" y="425" class="diagram-text" style="font-size: 11px;">• Higher cost</text>
                            
                            <!-- Hybrid characteristics -->
                            <text x="525" y="380" class="diagram-text" style="font-size: 11px;">• Flexibility</text>
                            <text x="525" y="395" class="diagram-text" style="font-size: 11px;">• Cost optimization</text>
                            <text x="525" y="410" class="diagram-text" style="font-size: 11px;">• Gradual migration</text>
                            <text x="525" y="425" class="diagram-text" style="font-size: 11px;">• Complex management</text>
                        </svg>
                        
                        <div class="diagram-legend">
                            <div class="legend-item">
                                <div class="legend-color" style="background: #e8f5e8;"></div>
                                <span>Public - Shared, cost-effective</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color" style="background: #f8d7da;"></div>
                                <span>Private - Dedicated, secure</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color" style="background: #fff3cd;"></div>
                                <span>Hybrid - Best of both worlds</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="diagram-container">
                        <h5>Hybrid Cloud Architecture Pattern</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
                            <!-- On-premises -->
                            <rect x="50" y="100" width="200" height="200" class="diagram-layer iaas" />
                            <text x="150" y="130" class="diagram-text" style="font-size: 16px; font-weight: bold;">On-Premises</text>
                            
                            <rect x="80" y="150" width="60" height="40" class="diagram-node" />
                            <text x="110" y="175" class="diagram-text">Critical Apps</text>
                            
                            <rect x="160" y="150" width="60" height="40" class="diagram-node" />
                            <text x="190" y="175" class="diagram-text">Legacy Systems</text>
                            
                            <rect x="80" y="210" width="60" height="40" class="diagram-node" />
                            <text x="110" y="235" class="diagram-text">Sensitive Data</text>
                            
                            <rect x="160" y="210" width="60" height="40" class="diagram-node" />
                            <text x="190" y="235" class="diagram-text">Compliance</text>
                            
                            <!-- Azure Cloud -->
                            <rect x="500" y="100" width="200" height="200" class="diagram-layer saas" />
                            <text x="600" y="130" class="diagram-text" style="font-size: 16px; font-weight: bold;">Azure Cloud</text>
                            
                            <rect x="530" y="150" width="60" height="40" class="diagram-node" />
                            <text x="560" y="175" class="diagram-text">Web Apps</text>
                            
                            <rect x="610" y="150" width="60" height="40" class="diagram-node" />
                            <text x="640" y="175" class="diagram-text">Analytics</text>
                            
                            <rect x="530" y="210" width="60" height="40" class="diagram-node" />
                            <text x="560" y="235" class="diagram-text">Dev/Test</text>
                            
                            <rect x="610" y="210" width="60" height="40" class="diagram-node" />
                            <text x="640" y="235" class="diagram-text">Backup</text>
                            
                            <!-- Connections -->
                            <rect x="300" y="150" width="150" height="100" class="diagram-layer paas" />
                            <text x="375" y="180" class="diagram-text" style="font-weight: bold;">Azure Arc</text>
                            <text x="375" y="200" class="diagram-text">Hybrid Management</text>
                            <text x="375" y="220" class="diagram-text">Unified Control Plane</text>
                            
                            <!-- VPN/ExpressRoute -->
                            <ellipse cx="375" cy="320" rx="80" ry="20" class="diagram-node" />
                            <text x="375" y="325" class="diagram-text">VPN/ExpressRoute</text>
                            
                            <!-- Connection lines -->
                            <line x1="250" y1="200" x2="300" y2="200" class="data-flow" />
                            <line x1="450" y1="200" x2="500" y2="200" class="data-flow" />
                            <line x1="150" y1="300" x2="375" y2="300" class="data-flow" />
                            <line x1="600" y1="300" x2="375" y2="300" class="data-flow" />
                            
                        </svg>
                    </div>
                    
                    <h4>Hybrid Cloud Architecture Patterns</h4>
                    <ul>
                        <li><strong>Cloud bursting:</strong> Temporary extension to public cloud during peak loads</li>
                        <li><strong>Data residency compliance:</strong> Keeping sensitive data on-premises while processing in cloud</li>
                        <li><strong>Disaster recovery:</strong> Using cloud as a backup site for on-premises infrastructure</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Azure Arc:</strong> Extends Azure services and management to any infrastructure, enabling true hybrid scenarios.
                    </div>
                    
                    <h4>Multi-Cloud Strategies</h4>
                    <ul>
                        <li><strong>Best-of-breed approach:</strong> Using different providers for different services</li>
                        <li><strong>Vendor diversification:</strong> Reducing risk through provider redundancy</li>
                        <li><strong>Geographic requirements:</strong> Compliance with different regional regulations</li>
                    </ul>
                    
                    <div class="warning">
                        <strong>Multi-Cloud Complexity:</strong> While reducing vendor lock-in, multi-cloud increases operational complexity and may increase costs.
                    </div>
                </div>
            `
        },
        
        'shared-responsibility': {
            title: 'Advanced Shared Responsibility & Security Models',
            content: `
                <div class="advanced-concept">
                    <h3>Security Responsibility Matrix</h3>
                    
                    <div class="diagram-container">
                        <h5>Shared Responsibility Model by Service Type</h5>
                        <svg class="diagram-svg" viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
                            <!-- Headers -->
                            <text x="150" y="30" class="diagram-text" style="font-size: 14px; font-weight: bold;">On-Premises</text>
                            <text x="300" y="30" class="diagram-text" style="font-size: 14px; font-weight: bold;">IaaS</text>
                            <text x="450" y="30" class="diagram-text" style="font-size: 14px; font-weight: bold;">PaaS</text>
                            <text x="600" y="30" class="diagram-text" style="font-size: 14px; font-weight: bold;">SaaS</text>
                            <text x="750" y="30" class="diagram-text" style="font-size: 14px; font-weight: bold;">Responsibility</text>
                            
                            <!-- Data & Content -->
                            <rect x="100" y="50" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="50" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="400" y="50" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="550" y="50" width="50" height="30" class="diagram-layer iaas" />
                            <text x="700" y="70" class="diagram-text">Data & Content</text>
                            
                            <!-- Identity & Access -->
                            <rect x="100" y="90" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="90" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="400" y="90" width="50" height="30" class="diagram-layer paas" />
                            <rect x="550" y="90" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="110" class="diagram-text">Identity & Access</text>
                            
                            <!-- Devices & Endpoints -->
                            <rect x="100" y="130" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="130" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="400" y="130" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="550" y="130" width="50" height="30" class="diagram-layer iaas" />
                            <text x="700" y="150" class="diagram-text">Devices & Endpoints</text>
                            
                            <!-- Applications -->
                            <rect x="100" y="170" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="170" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="400" y="170" width="50" height="30" class="diagram-layer saas" />
                            <rect x="550" y="170" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="190" class="diagram-text">Applications</text>
                            
                            <!-- Operating System -->
                            <rect x="100" y="210" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="210" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="400" y="210" width="50" height="30" class="diagram-layer saas" />
                            <rect x="550" y="210" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="230" class="diagram-text">Operating System</text>
                            
                            <!-- Network Controls -->
                            <rect x="100" y="250" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="250" width="50" height="30" class="diagram-layer paas" />
                            <rect x="400" y="250" width="50" height="30" class="diagram-layer saas" />
                            <rect x="550" y="250" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="270" class="diagram-text">Network Controls</text>
                            
                            <!-- Physical Hosts -->
                            <rect x="100" y="290" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="290" width="50" height="30" class="diagram-layer saas" />
                            <rect x="400" y="290" width="50" height="30" class="diagram-layer saas" />
                            <rect x="550" y="290" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="310" class="diagram-text">Physical Hosts</text>
                            
                            <!-- Physical Network -->
                            <rect x="100" y="330" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="330" width="50" height="30" class="diagram-layer saas" />
                            <rect x="400" y="330" width="50" height="30" class="diagram-layer saas" />
                            <rect x="550" y="330" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="350" class="diagram-text">Physical Network</text>
                            
                            <!-- Physical Datacenter -->
                            <rect x="100" y="370" width="50" height="30" class="diagram-layer iaas" />
                            <rect x="250" y="370" width="50" height="30" class="diagram-layer saas" />
                            <rect x="400" y="370" width="50" height="30" class="diagram-layer saas" />
                            <rect x="550" y="370" width="50" height="30" class="diagram-layer saas" />
                            <text x="700" y="390" class="diagram-text">Physical Datacenter</text>
                            
                            <!-- Legend indicators -->
                            <text x="450" y="450" class="diagram-text" style="font-size: 16px; font-weight: bold;">Responsibility Legend</text>
                            
                            <!-- Customer Responsibility -->
                            <rect x="200" y="470" width="30" height="20" class="diagram-layer iaas" />
                            <text x="240" y="485" class="diagram-text">Customer Responsibility</text>
                            
                            <!-- Shared Responsibility -->
                            <rect x="450" y="470" width="30" height="20" class="diagram-layer paas" />
                            <text x="490" y="485" class="diagram-text">Shared Responsibility</text>
                            
                            <!-- Microsoft Responsibility -->
                            <rect x="200" y="500" width="30" height="20" class="diagram-layer saas" />
                            <text x="240" y="515" class="diagram-text">Microsoft Responsibility</text>
                            
                            <!-- Zero Trust principles -->
                            <text x="450" y="550" class="diagram-text" style="font-size: 14px; font-weight: bold;">Zero Trust: Verify Explicitly, Least Privilege, Assume Breach</text>
                        </svg>
                    </div>
                    
                    <div class="diagram-container">
                        <h5>Zero Trust Security Architecture</h5>
                        <svg class="diagram-svg" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
                            <!-- User -->
                            <circle cx="100" cy="200" r="30" class="diagram-node" />
                            <text x="100" y="205" class="diagram-text">User</text>
                            
                            <!-- Identity Verification -->
                            <rect x="200" y="150" width="100" height="40" class="security-shield" />
                            <text x="250" y="175" class="diagram-text" style="fill: white;">Identity</text>
                            <text x="250" y="185" class="diagram-text" style="fill: white;">Verification</text>
                            
                            <!-- Device Trust -->
                            <rect x="200" y="210" width="100" height="40" class="security-shield" />
                            <text x="250" y="235" class="diagram-text" style="fill: white;">Device Trust</text>
                            
                            <!-- Policy Engine -->
                            <rect x="350" y="170" width="100" height="60" class="diagram-layer paas" />
                            <text x="400" y="195" class="diagram-text">Policy Engine</text>
                            <text x="400" y="210" class="diagram-text">Risk Assessment</text>
                            
                            <!-- Applications -->
                            <rect x="500" y="120" width="80" height="40" class="diagram-node" />
                            <text x="540" y="145" class="diagram-text">App A</text>
                            
                            <rect x="500" y="180" width="80" height="40" class="diagram-node" />
                            <text x="540" y="205" class="diagram-text">App B</text>
                            
                            <rect x="500" y="240" width="80" height="40" class="diagram-node" />
                            <text x="540" y="265" class="diagram-text">App C</text>
                            
                            <!-- Data -->
                            <rect x="650" y="170" width="80" height="60" class="diagram-layer saas" />
                            <text x="690" y="195" class="diagram-text">Protected</text>
                            <text x="690" y="210" class="diagram-text">Data</text>
                            
                            <!-- Connections with conditional access -->
                            <line x1="130" y1="200" x2="200" y2="170" class="diagram-arrow" />
                            <line x1="130" y1="200" x2="200" y2="230" class="diagram-arrow" />
                            
                            <line x1="300" y1="170" x2="350" y2="190" class="diagram-arrow" />
                            <line x1="300" y1="230" x2="350" y2="210" class="diagram-arrow" />
                            
                            <line x1="450" y1="185" x2="500" y2="140" class="diagram-arrow" />
                            <line x1="450" y1="200" x2="500" y2="200" class="diagram-arrow" />
                            <line x1="450" y1="215" x2="500" y2="260" class="diagram-arrow" />
                            
                            <line x1="580" y1="200" x2="650" y2="200" class="data-flow" />
                            
                            <!-- Trust boundaries -->
                            <circle cx="400" cy="200" r="120" fill="none" stroke="#ffc107" stroke-width="2" stroke-dasharray="10,5" />
                            <text x="400" y="90" class="diagram-text" style="font-size: 12px; fill: #ffc107;">Zero Trust Boundary</text>
                            
                            <!-- Verification points -->
                            <text x="250" y="130" class="diagram-text" style="font-size: 10px;">MFA Required</text>
                            <text x="400" y="130" class="diagram-text" style="font-size: 10px;">Risk-based Access</text>
                            <text x="540" y="100" class="diagram-text" style="font-size: 10px;">Least Privilege</text>
                        </svg>
                    </div>
                    
                    <h4>Zero Trust Security Model</h4>
                    <ul>
                        <li><strong>Never trust, always verify:</strong> Every access request is authenticated and authorized</li>
                        <li><strong>Least privilege access:</strong> Users get minimum permissions needed</li>
                        <li><strong>Assume breach:</strong> Design systems assuming they may be compromised</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Azure Security Center:</strong> Provides unified security management and threat protection across hybrid cloud workloads.
                    </div>
                    
                    <h4>Compliance Frameworks</h4>
                    <ul>
                        <li><strong>SOC 2 Type II:</strong> Security, availability, processing integrity controls</li>
                        <li><strong>ISO 27001:</strong> Information security management systems</li>
                        <li><strong>GDPR compliance:</strong> Data protection and privacy regulations</li>
                        <li><strong>HIPAA:</strong> Healthcare information protection requirements</li>
                    </ul>
                    
                    <div class="tip">
                        <strong>Azure Sentinel:</strong> Cloud-native SIEM (Security Information and Event Management) that uses AI to detect threats.
                    </div>
                </div>
            `
        },
        
        'azure-accounts': {
            title: 'Advanced Azure Account & Subscription Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Enterprise Account Hierarchy</h3>
                    
                    <h4>Management Group Strategies</h4>
                    <ul>
                        <li><strong>Hierarchical governance:</strong> Policies and access control inheritance</li>
                        <li><strong>Business unit alignment:</strong> Organizing by department or geography</li>
                        <li><strong>Environment segregation:</strong> Development, staging, production boundaries</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Subscription Limits:</strong> Each subscription has resource limits (e.g., 25,000 VMs per region). Plan accordingly for large deployments.
                    </div>
                </div>
            `
        },
        
        'management-tools': {
            title: 'Advanced Azure Management & Automation',
            content: `
                <div class="advanced-concept">
                    <h3>Infrastructure as Code (IaC) Mastery</h3>
                    
                    <h4>ARM Templates Advanced Patterns</h4>
                    <ul>
                        <li><strong>Nested templates:</strong> Modular, reusable template components</li>
                        <li><strong>Linked templates:</strong> External template references for complex deployments</li>
                        <li><strong>Template specs:</strong> Versioned template packages for governance</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Cloud Shell Advantages:</strong> Pre-configured environment with tools and authentication, accessible from any device.
                    </div>
                </div>
            `
        },
        
        'compute-services': {
            title: 'Advanced Azure Compute Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Compute Service Selection Matrix</h3>
                    
                    <h4>Virtual Machines - Advanced Configurations</h4>
                    <ul>
                        <li><strong>VM Scale Sets:</strong> Auto-scaling groups with load balancing</li>
                        <li><strong>Dedicated Hosts:</strong> Single-tenant physical servers for compliance</li>
                        <li><strong>Ultra SSD:</strong> Sub-millisecond latency for performance-critical applications</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Kubernetes Best Practices:</strong> Use namespaces, resource quotas, and network policies for multi-tenant clusters.
                    </div>
                </div>
            `
        },
        
        'networking': {
            title: 'Advanced Azure Networking Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Software-Defined Networking in Azure</h3>
                    
                    <h4>Virtual Network Advanced Patterns</h4>
                    <ul>
                        <li><strong>Hub-spoke topology:</strong> Centralized connectivity and shared services</li>
                        <li><strong>Mesh networks:</strong> Direct connectivity between all VNets</li>
                        <li><strong>Transit routing:</strong> Routing through Network Virtual Appliances</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>ExpressRoute Benefits:</strong> Predictable bandwidth, lower latency, and enhanced security compared to internet-based connections.
                    </div>
                </div>
            `
        },
        
        'storage': {
            title: 'Advanced Azure Storage Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Storage Service Deep Dive</h3>
                    
                    <h4>Blob Storage Advanced Features</h4>
                    <ul>
                        <li><strong>Access tiers:</strong> Hot, Cool, Archive for cost optimization</li>
                        <li><strong>Lifecycle management:</strong> Automated tier transitions</li>
                        <li><strong>Change feed:</strong> Track blob modifications for event-driven architectures</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Performance Tiers:</strong> Premium storage uses SSDs for low-latency, high-IOPS workloads while standard storage uses HDDs for cost-effective capacity.
                    </div>
                </div>
            `
        },
        
        'identity-access': {
            title: 'Advanced Identity & Access Management',
            content: `
                <div class="advanced-concept">
                    <h3>Zero Trust Identity Architecture</h3>
                    
                    <h4>Azure Active Directory Advanced Features</h4>
                    <ul>
                        <li><strong>Conditional Access:</strong> Risk-based access policies</li>
                        <li><strong>Privileged Identity Management (PIM):</strong> Just-in-time admin access</li>
                        <li><strong>Identity Protection:</strong> AI-powered risk detection</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Passwordless Authentication:</strong> Windows Hello, FIDO2 keys, and Microsoft Authenticator app provide stronger security than traditional passwords.
                    </div>
                </div>
            `
        },
        
        'network-security': {
            title: 'Advanced Network Security Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Defense in Depth Strategy</h3>
                    
                    <h4>Network Security Layers</h4>
                    <ul>
                        <li><strong>Perimeter security:</strong> Azure Firewall, WAF, DDoS Protection</li>
                        <li><strong>Network segmentation:</strong> NSGs, ASGs, VNet isolation</li>
                        <li><strong>Host-based security:</strong> Endpoint protection, disk encryption</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Firewall Manager:</strong> Centrally manage Azure Firewall policies across multiple subscriptions and regions.
                    </div>
                </div>
            `
        },
        
        'compliance': {
            title: 'Advanced Compliance & Trust Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Compliance Framework Implementation</h3>
                    
                    <h4>Microsoft Trust Center Deep Dive</h4>
                    <ul>
                        <li><strong>Compliance offerings:</strong> 90+ compliance certifications globally</li>
                        <li><strong>Transparency reports:</strong> Government data requests and responses</li>
                        <li><strong>Audit reports:</strong> SOC, ISO, FedRAMP documentation</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Azure Sovereign Clouds:</strong> Azure Government, Azure Germany, and Azure China provide additional data sovereignty guarantees.
                    </div>
                </div>
            `
        },
        
        'cost-management': {
            title: 'Advanced Cost Management & SLA Architecture',
            content: `
                <div class="advanced-concept">
                    <h3>Cloud Financial Management (FinOps)</h3>
                    
                    <h4>Cost Optimization Strategies</h4>
                    <ul>
                        <li><strong>Right-sizing:</strong> Match resources to actual usage patterns</li>
                        <li><strong>Reserved Instances:</strong> 1-3 year commitments for predictable workloads</li>
                        <li><strong>Azure Spot VMs:</strong> Up to 90% savings for fault-tolerant workloads</li>
                    </ul>
                    
                    <div class="highlight">
                        <strong>Azure Hybrid Benefit:</strong> Use existing Windows Server and SQL Server licenses in Azure for up to 40% savings.
                    </div>
                </div>
            `
        }
    };
    
    return advancedConcepts[moduleId] || {
        title: 'Advanced Concepts Coming Soon',
        content: '<p>Advanced concepts for this topic are currently being developed. Please check back soon!</p>'
    };
}

function getSectionFromModule(moduleId) {
    const cloudModules = ['cloud-basics', 'service-models', 'deployment-models', 'shared-responsibility'];
    const coreModules = ['azure-accounts', 'management-tools', 'compute-services', 'networking', 'storage'];
    const securityModules = ['identity-access', 'network-security', 'compliance', 'cost-management'];

    if (cloudModules.includes(moduleId)) return 'cloudConcepts';
    if (coreModules.includes(moduleId)) return 'coreServices';
    if (securityModules.includes(moduleId)) return 'security';
    return null;
}

function unlockNextModule(completedModule) {
    const moduleCards = document.querySelectorAll('.module-card');
    let foundCurrent = false;

    moduleCards.forEach(card => {
        if (foundCurrent) {
            const status = card.querySelector('.module-status');
            const icon = status.querySelector('i');
            const text = status.querySelector('span');

            icon.className = 'fas fa-play-circle';
            text.textContent = 'Start Learning';
            foundCurrent = false;
        }

        if (card.dataset.module === completedModule) {
            foundCurrent = true;
            const status = card.querySelector('.module-status');
            const icon = status.querySelector('i');
            const text = status.querySelector('span');

            icon.className = 'fas fa-check-circle';
            text.textContent = 'Completed';
            card.classList.add('completed');
        }
    });
}

// Test functionality
function startTest(testType) {
    const questions = generateTestQuestions(testType);
    currentTest = {
        type: testType,
        questions: questions,
        timeLimit: getTestTimeLimit(testType),
        startTime: Date.now()
    };

    currentQuestionIndex = 0;
    userAnswers = new Array(questions.length).fill(null);
    testInProgress = true;

    showTestInterface();
    displayQuestion();
    startTestTimer();
}

function generateTestQuestions(testType) {
    const allQuestions = getTestQuestions();
    let numQuestions;

    switch (testType) {
        case 'quick': numQuestions = 10; break;
        case 'practice': numQuestions = 30; break;
        case 'full': numQuestions = 60; break;
        default: numQuestions = 10;
    }

    // Shuffle and select questions
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, numQuestions);
}

function getTestTimeLimit(testType) {
    switch (testType) {
        case 'quick': return 15 * 60; // 15 minutes
        case 'practice': return 45 * 60; // 45 minutes
        case 'full': return 85 * 60; // 85 minutes
        default: return 15 * 60;
    }
}

function showTestInterface() {
    document.querySelector('.test-options').style.display = 'none';
    document.getElementById('test-interface').classList.remove('hidden');

    document.getElementById('prev-btn').addEventListener('click', previousQuestion);
    document.getElementById('next-btn').addEventListener('click', nextQuestion);
    document.getElementById('submit-btn').addEventListener('click', submitTest);
}

function displayQuestion() {
    const question = currentTest.questions[currentQuestionIndex];
    const questionText = document.getElementById('question-text');
    const questionOptions = document.getElementById('question-options');
    const questionCounter = document.getElementById('question-counter');

    questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${currentTest.questions.length}`;
    questionText.textContent = question.question;

    questionOptions.innerHTML = '';
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.innerHTML = `
            <input type="radio" name="answer" value="${index}" id="option${index}" 
                   ${userAnswers[currentQuestionIndex] === index ? 'checked' : ''}>
            <label for="option${index}">${option}</label>
        `;
        questionOptions.appendChild(optionDiv);
    });

    // Update navigation buttons
    document.getElementById('prev-btn').disabled = currentQuestionIndex === 0;

    if (currentQuestionIndex === currentTest.questions.length - 1) {
        document.getElementById('next-btn').classList.add('hidden');
        document.getElementById('submit-btn').classList.remove('hidden');
    } else {
        document.getElementById('next-btn').classList.remove('hidden');
        document.getElementById('submit-btn').classList.add('hidden');
    }

    // Add event listeners for answer selection
    document.querySelectorAll('input[name="answer"]').forEach(input => {
        input.addEventListener('change', (e) => {
            userAnswers[currentQuestionIndex] = parseInt(e.target.value);
        });
    });
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

function nextQuestion() {
    if (currentQuestionIndex < currentTest.questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    }
}

function startTestTimer() {
    let timeRemaining = currentTest.timeLimit;
    const timerDisplay = document.getElementById('test-timer');

    testTimer = setInterval(() => {
        timeRemaining--;

        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        if (timeRemaining <= 0) {
            clearInterval(testTimer);
            submitTest();
        }
    }, 1000);
}

function submitTest() {
    clearInterval(testTimer);
    testInProgress = false;

    const score = calculateScore();
    displayTestResults(score);

    // Save test completion
    learningProgress.testsCompleted.push({
        type: currentTest.type,
        score: score.percentage,
        date: new Date().toISOString(),
        answers: userAnswers
    });

    saveProgress();
}

function calculateScore() {
    let correct = 0;

    currentTest.questions.forEach((question, index) => {
        if (userAnswers[index] === question.correct) {
            correct++;
        }
    });

    const percentage = Math.round((correct / currentTest.questions.length) * 100);

    return {
        correct: correct,
        total: currentTest.questions.length,
        percentage: percentage,
        passed: percentage >= 70
    };
}

function displayTestResults(score) {
    document.getElementById('test-interface').classList.add('hidden');
    document.getElementById('test-results').classList.remove('hidden');

    document.getElementById('score-percentage').textContent = `${score.percentage}%`;
    document.getElementById('score-text').textContent = `You scored ${score.correct} out of ${score.total}`;
    document.getElementById('pass-status').textContent = score.passed ?
        'Congratulations! You passed!' :
        'Keep studying! You need 70% to pass.';

    // Topic breakdown
    displayTopicBreakdown();
}

function displayTopicBreakdown() {
    const topicScores = calculateTopicScores();
    const container = document.getElementById('topic-scores');

    container.innerHTML = '';
    Object.entries(topicScores).forEach(([topic, score]) => {
        const topicDiv = document.createElement('div');
        topicDiv.className = 'topic-score';
        topicDiv.innerHTML = `
            <span class="topic-name">${topic}</span>
            <div class="progress-bar small">
                <div class="progress-fill" style="width: ${score}%"></div>
            </div>
            <span class="topic-percentage">${score}%</span>
        `;
        container.appendChild(topicDiv);
    });
}

function calculateTopicScores() {
    const topics = {
        'Cloud Concepts': 0,
        'Core Services': 0,
        'Security': 0
    };

    // This would be more sophisticated in a real implementation
    // For now, return sample data
    return {
        'Cloud Concepts': Math.floor(Math.random() * 100),
        'Core Services': Math.floor(Math.random() * 100),
        'Security': Math.floor(Math.random() * 100)
    };
}

function reviewAnswers() {
    // Implementation for answer review
    showNotification('Answer review feature coming soon!', 'info');
}

function retakeTest() {
    document.getElementById('test-results').classList.add('hidden');
    document.querySelector('.test-options').style.display = 'grid';
}

// Progress tracking
function updateProgressDisplay() {
    const totalModules = learningProgress.cloudConcepts.total +
        learningProgress.coreServices.total +
        learningProgress.security.total;

    const completedModules = learningProgress.cloudConcepts.completed.length +
        learningProgress.coreServices.completed.length +
        learningProgress.security.completed.length;

    const overallProgress = Math.round((completedModules / totalModules) * 100);

    // Update dashboard progress
    document.querySelectorAll('.progress-fill').forEach(fill => {
        if (fill.closest('.progress-overview')) {
            fill.style.width = `${overallProgress}%`;
        }
    });

    document.querySelectorAll('.progress-text').forEach(text => {
        text.textContent = `${overallProgress}% Complete`;
    });

    // Update section progress cards
    updateSectionProgress('cloud-concepts', learningProgress.cloudConcepts);
    updateSectionProgress('core-services', learningProgress.coreServices);
    updateSectionProgress('security', learningProgress.security);
}

function updateSectionProgress(sectionId, sectionData) {
    const card = document.querySelector(`[data-target="${sectionId}"]`);
    if (card) {
        const progressFill = card.querySelector('.progress-fill');
        const progressText = card.querySelector('.card-progress span');
        const progress = Math.round((sectionData.completed.length / sectionData.total) * 100);

        progressFill.style.width = `${progress}%`;
        progressText.textContent = `${sectionData.completed.length}/${sectionData.total} Topics`;
    }
}

// Study timer
function startStudyTimer() {
    studyTimer = setInterval(() => {
        studyTime++;
        updateStudyTimeDisplay();
    }, 1000);
}

function updateStudyTimeDisplay() {
    const hours = Math.floor(studyTime / 3600);
    const timeDisplay = document.querySelector('.stat-card:nth-child(4) .stat-value');
    if (timeDisplay) {
        timeDisplay.textContent = `${hours}h`;
    }
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Module content data
function getModuleContent(moduleId) {
    const moduleData = {
        'cloud-basics': {
            title: 'Cloud Computing Basics',
            content: `
                <div class="learning-content">
                    <h3>What is Cloud Computing?</h3>
                    <p>Cloud computing is the delivery of computing services over the internet ("the cloud") to offer faster innovation, flexible resources, and economies of scale.</p>
                    
                    <h4>Key Characteristics:</h4>
                    <ul>
                        <li><strong>On-demand self-service:</strong> Users can provision resources automatically without human interaction</li>
                        <li><strong>Broad network access:</strong> Services are available over the network through standard mechanisms</li>
                        <li><strong>Resource pooling:</strong> Provider's computing resources are pooled to serve multiple consumers</li>
                        <li><strong>Rapid elasticity:</strong> Capabilities can be elastically provisioned and released</li>
                        <li><strong>Measured service:</strong> Resource usage can be monitored, controlled, and reported</li>
                    </ul>
                    
                    <h4>Benefits of Cloud Computing:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Cost Effectiveness</h5>
                            <p>Pay only for what you use, no upfront capital expenses</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Scalability</h5>
                            <p>Scale up or down based on demand automatically</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Global Reach</h5>
                            <p>Deploy applications closer to users worldwide</p>
                        </div>
                        <div class="benefit-item">
                            <h5>High Availability</h5>
                            <p>Built-in redundancy and disaster recovery</p>
                        </div>
                    </div>
                    
                    <h4>Key Concepts:</h4>
                    <p><strong>Elasticity vs Scalability:</strong></p>
                    <ul>
                        <li><strong>Scalability:</strong> The ability to increase capacity to handle growing workload</li>
                        <li><strong>Elasticity:</strong> The ability to automatically scale up or down based on demand</li>
                    </ul>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which cloud characteristic allows automatic provisioning of resources without human interaction?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz1" value="a"> Broad network access</label>
                            <label><input type="radio" name="quiz1" value="b"> On-demand self-service</label>
                            <label><input type="radio" name="quiz1" value="c"> Resource pooling</label>
                        </div>
                        <button onclick="checkQuiz('quiz1', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'service-models': {
            title: 'Cloud Service Models',
            content: `
                <div class="learning-content">
                    <h3>The Three Cloud Service Models</h3>
                    <p>Cloud services are typically categorized into three main models, each offering different levels of abstraction and management:</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Software as a Service (SaaS)</h4>
                            <p><strong>What it is:</strong> Complete applications delivered over the internet</p>
                            <p><strong>You manage:</strong> User data and access</p>
                            <p><strong>Provider manages:</strong> Everything else (infrastructure, platform, application)</p>
                            <p><strong>Examples:</strong> Microsoft 365, Salesforce, Gmail, Dropbox</p>
                            <p><strong>Use cases:</strong> Email, productivity apps, CRM systems</p>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Platform as a Service (PaaS)</h4>
                            <p><strong>What it is:</strong> Development and deployment platform in the cloud</p>
                            <p><strong>You manage:</strong> Applications and data</p>
                            <p><strong>Provider manages:</strong> Runtime, middleware, OS, infrastructure</p>
                            <p><strong>Examples:</strong> Azure App Service, Google App Engine, Heroku</p>
                            <p><strong>Use cases:</strong> Web app development, API development, microservices</p>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Infrastructure as a Service (IaaS)</h4>
                            <p><strong>What it is:</strong> Virtualized computing resources over the internet</p>
                            <p><strong>You manage:</strong> OS, middleware, runtime, applications, data</p>
                            <p><strong>Provider manages:</strong> Physical hardware, networking, storage</p>
                            <p><strong>Examples:</strong> Azure Virtual Machines, Amazon EC2, Google Compute Engine</p>
                            <p><strong>Use cases:</strong> Virtual machines, storage, networking, load balancers</p>
                        </div>
                    </div>
                    
                    <h4>Comparison Table:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Aspect</th>
                                <th>IaaS</th>
                                <th>PaaS</th>
                                <th>SaaS</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Control</td>
                                <td>High</td>
                                <td>Medium</td>
                                <td>Low</td>
                            </tr>
                            <tr>
                                <td>Management Overhead</td>
                                <td>High</td>
                                <td>Medium</td>
                                <td>Low</td>
                            </tr>
                            <tr>
                                <td>Time to Market</td>
                                <td>Slower</td>
                                <td>Fast</td>
                                <td>Fastest</td>
                            </tr>
                            <tr>
                                <td>Customization</td>
                                <td>High</td>
                                <td>Medium</td>
                                <td>Limited</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Real-World Scenario:</h4>
                        <p><strong>Company XYZ needs to:</strong></p>
                        <ul>
                            <li><strong>Host their website:</strong> PaaS (Azure App Service) - focus on code, not infrastructure</li>
                            <li><strong>Run legacy applications:</strong> IaaS (Azure VMs) - need full control over OS and configuration</li>
                            <li><strong>Provide email to employees:</strong> SaaS (Microsoft 365) - ready-to-use solution</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which service model would be best for a developer who wants to deploy a web application without managing the underlying infrastructure?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz2" value="a"> IaaS</label>
                            <label><input type="radio" name="quiz2" value="b"> PaaS</label>
                            <label><input type="radio" name="quiz2" value="c"> SaaS</label>
                        </div>
                        <button onclick="checkQuiz('quiz2', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'deployment-models': {
            title: 'Cloud Deployment Models',
            content: `
                <div class="learning-content">
                    <h3>Cloud Deployment Models</h3>
                    <p>Cloud deployment models define where and how cloud resources are deployed and managed.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Public Cloud</h4>
                            <p><strong>Definition:</strong> Services offered over the public internet and available to anyone who wants to purchase them</p>
                            <p><strong>Characteristics:</strong></p>
                            <ul>
                                <li>Owned and operated by third-party cloud service providers</li>
                                <li>Resources shared among multiple organizations</li>
                                <li>Accessed via secure network connections</li>
                                <li>No capital expenditure for hardware</li>
                                <li>High scalability and reliability</li>
                            </ul>
                            <p><strong>Examples:</strong> Microsoft Azure, AWS, Google Cloud Platform</p>
                            <p><strong>Best for:</strong> Small to medium businesses, development/testing, web applications</p>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Private Cloud</h4>
                            <p><strong>Definition:</strong> Cloud services used exclusively by one organization</p>
                            <p><strong>Characteristics:</strong></p>
                            <ul>
                                <li>Can be physically located on-premises or hosted by a third party</li>
                                <li>Dedicated resources for single organization</li>
                                <li>Greater control over security and compliance</li>
                                <li>Higher costs but more customization</li>
                                <li>Organization responsible for maintenance and updates</li>
                            </ul>
                            <p><strong>Examples:</strong> VMware vSphere, Microsoft Azure Stack</p>
                            <p><strong>Best for:</strong> Large enterprises, highly regulated industries, sensitive data</p>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Hybrid Cloud</h4>
                            <p><strong>Definition:</strong> Combination of public and private clouds, connected by technology that allows data and applications to be shared</p>
                            <p><strong>Characteristics:</strong></p>
                            <ul>
                                <li>Flexibility to run workloads in the most appropriate location</li>
                                <li>Can move workloads between private and public clouds</li>
                                <li>Keep sensitive data in private cloud</li>
                                <li>Use public cloud for scalable resources</li>
                                <li>More complex to manage</li>
                            </ul>
                            <p><strong>Examples:</strong> Azure Arc, Azure Stack Hub</p>
                            <p><strong>Best for:</strong> Organizations with varying security requirements, legacy system integration</p>
                        </div>
                    </div>
                    
                    <h4>Comparison Table:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Aspect</th>
                                <th>Public Cloud</th>
                                <th>Private Cloud</th>
                                <th>Hybrid Cloud</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Cost</td>
                                <td>Low (pay-as-you-go)</td>
                                <td>High (capital investment)</td>
                                <td>Medium (mixed model)</td>
                            </tr>
                            <tr>
                                <td>Control</td>
                                <td>Limited</td>
                                <td>Full control</td>
                                <td>Balanced control</td>
                            </tr>
                            <tr>
                                <td>Security</td>
                                <td>Provider managed</td>
                                <td>Organization managed</td>
                                <td>Mixed responsibility</td>
                            </tr>
                            <tr>
                                <td>Scalability</td>
                                <td>Highly scalable</td>
                                <td>Limited by hardware</td>
                                <td>Flexible scaling</td>
                            </tr>
                            <tr>
                                <td>Maintenance</td>
                                <td>Provider responsibility</td>
                                <td>Organization responsibility</td>
                                <td>Shared responsibility</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Real-World Use Cases:</h4>
                        <p><strong>Healthcare Organization:</strong></p>
                        <ul>
                            <li><strong>Private Cloud:</strong> Patient records and sensitive medical data</li>
                            <li><strong>Public Cloud:</strong> Patient portal and appointment scheduling</li>
                            <li><strong>Hybrid:</strong> Secure connection allowing authorized access to patient data from public applications</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which deployment model would be most suitable for a company that wants to keep sensitive financial data on-premises but use cloud services for customer-facing applications?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz3" value="a"> Public Cloud</label>
                            <label><input type="radio" name="quiz3" value="b"> Private Cloud</label>
                            <label><input type="radio" name="quiz3" value="c"> Hybrid Cloud</label>
                        </div>
                        <button onclick="checkQuiz('quiz3', 'c')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'shared-responsibility': {
            title: 'Shared Responsibility Model',
            content: `
                <div class="learning-content">
                    <h3>Azure Shared Responsibility Model</h3>
                    <p>The shared responsibility model defines which security tasks are handled by the cloud provider (Microsoft) and which are handled by the customer (you).</p>
                    
                    <h4>Key Principle:</h4>
                    <p><strong>Responsibility shifts based on service type:</strong> As you move from IaaS → PaaS → SaaS, Microsoft takes on more responsibility.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer iaas">
                            <h4>Infrastructure as a Service (IaaS) - Azure Virtual Machines</h4>
                            <p><strong>Microsoft Responsible For:</strong></p>
                            <ul>
                                <li>Physical datacenter security</li>
                                <li>Physical network controls</li>
                                <li>Physical hosts</li>
                                <li>Hypervisor</li>
                            </ul>
                            <p><strong>Customer Responsible For:</strong></p>
                            <ul>
                                <li>Operating system patches and updates</li>
                                <li>Network controls and firewall rules</li>
                                <li>Applications and data</li>
                                <li>Identity and access management</li>
                                <li>Endpoint protection</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Platform as a Service (PaaS) - Azure App Service</h4>
                            <p><strong>Microsoft Responsible For:</strong></p>
                            <ul>
                                <li>Everything in IaaS +</li>
                                <li>Operating system</li>
                                <li>Development tools and database management systems</li>
                                <li>Patch management</li>
                            </ul>
                            <p><strong>Customer Responsible For:</strong></p>
                            <ul>
                                <li>Applications and data</li>
                                <li>Identity and access management</li>
                                <li>Application-level security</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer saas">
                            <h4>Software as a Service (SaaS) - Microsoft 365</h4>
                            <p><strong>Microsoft Responsible For:</strong></p>
                            <ul>
                                <li>Everything in PaaS +</li>
                                <li>Application security</li>
                                <li>Software updates</li>
                                <li>Feature functionality</li>
                            </ul>
                            <p><strong>Customer Responsible For:</strong></p>
                            <ul>
                                <li>Data classification and protection</li>
                                <li>User access management</li>
                                <li>Device management</li>
                                <li>Account and identity security</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Always Customer Responsibility:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Data</h5>
                            <p>Your data classification, protection, and governance</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Endpoints</h5>
                            <p>Mobile devices, PCs, and IoT devices</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Accounts & Identities</h5>
                            <p>User accounts and identity management</p>
                        </div>
                    </div>
                    
                    <h4>Always Microsoft Responsibility:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Physical Security</h5>
                            <p>Datacenter physical security and access</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Physical Network</h5>
                            <p>Physical network infrastructure</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Physical Hosts</h5>
                            <p>Physical servers and hardware</p>
                        </div>
                    </div>
                    
                    <div class="real-world-example">
                        <h4>Real-World Example:</h4>
                        <p><strong>Company deploys a web application on Azure VM:</strong></p>
                        <ul>
                            <li><strong>Microsoft ensures:</strong> The physical server is secure, powered, and connected</li>
                            <li><strong>Customer ensures:</strong> The Windows OS is patched, antivirus is updated, and application is secure</li>
                            <li><strong>Shared:</strong> Network security (Microsoft provides infrastructure, customer configures rules)</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>In Azure Virtual Machines (IaaS), who is responsible for installing operating system updates?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz4" value="a"> Microsoft</label>
                            <label><input type="radio" name="quiz4" value="b"> Customer</label>
                            <label><input type="radio" name="quiz4" value="c"> Shared responsibility</label>
                        </div>
                        <button onclick="checkQuiz('quiz4', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'azure-accounts': {
            title: 'Azure Accounts & Subscriptions',
            content: `
                <div class="learning-content">
                    <h3>Azure Account Hierarchy</h3>
                    <p>Understanding Azure's organizational structure is crucial for managing resources, billing, and access control.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Azure Account</h4>
                            <p><strong>What it is:</strong> Your identity in Azure, typically linked to an email address</p>
                            <p><strong>Key points:</strong></p>
                            <ul>
                                <li>Can be associated with Microsoft Account or Work/School Account</li>
                                <li>Acts as the billing entity</li>
                                <li>Can have multiple subscriptions</li>
                                <li>Account administrator has full control</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure Subscription</h4>
                            <p><strong>What it is:</strong> A logical container for Azure resources with billing and access boundaries</p>
                            <p><strong>Key points:</strong></p>
                            <ul>
                                <li>All resources must belong to a subscription</li>
                                <li>Billing is calculated at subscription level</li>
                                <li>Access control can be applied at subscription level</li>
                                <li>Has limits and quotas for resources</li>
                            </ul>
                            <p><strong>Subscription Types:</strong></p>
                            <ul>
                                <li><strong>Free:</strong> $200 credit for 30 days + free services for 12 months</li>
                                <li><strong>Pay-As-You-Go:</strong> Pay only for what you use</li>
                                <li><strong>Enterprise Agreement:</strong> Volume licensing for large organizations</li>
                                <li><strong>Student:</strong> Free services for students</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Management Groups</h4>
                            <p><strong>What it is:</strong> Containers that help you manage access, policy, and compliance across multiple subscriptions</p>
                            <p><strong>Key benefits:</strong></p>
                            <ul>
                                <li>Organize subscriptions into hierarchies</li>
                                <li>Apply policies across multiple subscriptions</li>
                                <li>Manage access control at scale</li>
                                <li>Up to 6 levels of depth</li>
                                <li>10,000 management groups per directory</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Resource Organization:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Resource Groups</h5>
                            <p>Logical containers for resources that share lifecycle, permissions, and policies</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Resources</h5>
                            <p>Individual services like VMs, storage accounts, databases</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Regions</h5>
                            <p>Geographic locations where resources are deployed</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Availability Zones</h5>
                            <p>Physically separate datacenters within a region</p>
                        </div>
                    </div>
                    
                    <h4>Billing Structure:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Level</th>
                                <th>Billing Scope</th>
                                <th>Access Control</th>
                                <th>Policy Application</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Management Group</td>
                                <td>Aggregated</td>
                                <td>Yes</td>
                                <td>Yes</td>
                            </tr>
                            <tr>
                                <td>Subscription</td>
                                <td>Primary</td>
                                <td>Yes</td>
                                <td>Yes</td>
                            </tr>
                            <tr>
                                <td>Resource Group</td>
                                <td>Grouped</td>
                                <td>Yes</td>
                                <td>Yes</td>
                            </tr>
                            <tr>
                                <td>Resource</td>
                                <td>Individual</td>
                                <td>Yes</td>
                                <td>Yes</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Enterprise Scenario:</h4>
                        <p><strong>Contoso Corp Structure:</strong></p>
                        <ul>
                            <li><strong>Root Management Group:</strong> Contoso Corp</li>
                            <li><strong>Child Management Groups:</strong> Production, Development, HR</li>
                            <li><strong>Subscriptions:</strong> Web Apps Prod, Database Prod, Dev Environment</li>
                            <li><strong>Resource Groups:</strong> Frontend-RG, Backend-RG, Database-RG</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>What is the primary billing boundary in Azure?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz5" value="a"> Management Group</label>
                            <label><input type="radio" name="quiz5" value="b"> Subscription</label>
                            <label><input type="radio" name="quiz5" value="c"> Resource Group</label>
                        </div>
                        <button onclick="checkQuiz('quiz5', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'management-tools': {
            title: 'Azure Management Tools',
            content: `
                <div class="learning-content">
                    <h3>Azure Management Tools</h3>
                    <p>Azure provides various tools to help you manage, deploy, and monitor your cloud resources effectively.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Azure Portal</h4>
                            <p><strong>What it is:</strong> Web-based user interface for managing Azure resources</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Graphical user interface for resource management</li>
                                <li>Customizable dashboards and favorites</li>
                                <li>Built-in monitoring and alerting</li>
                                <li>Role-based access control integration</li>
                                <li>Mobile app available for basic operations</li>
                            </ul>
                            <p><strong>Best for:</strong> Day-to-day management, learning Azure, one-off tasks</p>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure CLI & PowerShell</h4>
                            <p><strong>Azure CLI:</strong> Cross-platform command-line tool</p>
                            <ul>
                                <li>Works on Windows, macOS, and Linux</li>
                                <li>Simple, easy-to-remember commands</li>
                                <li>JSON output format</li>
                                <li>Great for scripting and automation</li>
                            </ul>
                            <p><strong>Azure PowerShell:</strong> PowerShell module for Azure management</p>
                            <ul>
                                <li>Object-oriented scripting environment</li>
                                <li>Deep integration with Windows environments</li>
                                <li>Powerful scripting capabilities</li>
                                <li>Works with PowerShell Core (cross-platform)</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Azure Cloud Shell</h4>
                            <p><strong>What it is:</strong> Browser-based shell environment with Azure tools pre-installed</p>
                            <p><strong>Features:</strong></p>
                            <ul>
                                <li>Choose between Bash or PowerShell</li>
                                <li>Azure CLI and PowerShell pre-installed</li>
                                <li>Persistent file storage (5 GB)</li>
                                <li>Automatically authenticated</li>
                                <li>Common development tools included</li>
                            </ul>
                            <p><strong>Benefits:</strong> No local installation needed, always up-to-date tools</p>
                        </div>
                    </div>
                    
                    <h4>Infrastructure as Code (IaC) Tools:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>ARM Templates</h5>
                            <p>Azure native declarative JSON templates for resource deployment</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Bicep</h5>
                            <p>Domain-specific language (DSL) that compiles to ARM templates</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Terraform</h5>
                            <p>Third-party tool for multi-cloud infrastructure provisioning</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure DevOps</h5>
                            <p>End-to-end DevOps solution with CI/CD pipelines</p>
                        </div>
                    </div>
                    
                    <h4>Tool Comparison:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Tool</th>
                                <th>Interface</th>
                                <th>Best For</th>
                                <th>Learning Curve</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Azure Portal</td>
                                <td>GUI</td>
                                <td>Learning, one-off tasks</td>
                                <td>Easy</td>
                            </tr>
                            <tr>
                                <td>Azure CLI</td>
                                <td>Command Line</td>
                                <td>Automation, scripting</td>
                                <td>Medium</td>
                            </tr>
                            <tr>
                                <td>PowerShell</td>
                                <td>Command Line</td>
                                <td>Windows environments</td>
                                <td>Medium</td>
                            </tr>
                            <tr>
                                <td>ARM Templates</td>
                                <td>JSON Code</td>
                                <td>Infrastructure as Code</td>
                                <td>Hard</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>DevOps Workflow Example:</h4>
                        <ol>
                            <li><strong>Development:</strong> Write ARM templates in VS Code</li>
                            <li><strong>Testing:</strong> Validate templates using Azure CLI</li>
                            <li><strong>Version Control:</strong> Store templates in Git repository</li>
                            <li><strong>CI/CD:</strong> Deploy using Azure DevOps pipelines</li>
                            <li><strong>Monitoring:</strong> Track deployments in Azure Portal</li>
                        </ol>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure management tool requires no local installation and is accessible from any web browser?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz6" value="a"> Azure CLI</label>
                            <label><input type="radio" name="quiz6" value="b"> Azure PowerShell</label>
                            <label><input type="radio" name="quiz6" value="c"> Azure Cloud Shell</label>
                        </div>
                        <button onclick="checkQuiz('quiz6', 'c')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'compute-services': {
            title: 'Azure Compute Services',
            content: `
                <div class="learning-content">
                    <h3>Azure Compute Services</h3>
                    <p>Azure offers various compute services to run your applications and workloads in the cloud.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer iaas">
                            <h4>Azure Virtual Machines (VMs)</h4>
                            <p><strong>What it is:</strong> On-demand, scalable computing resources (IaaS)</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Full control over operating system</li>
                                <li>Support for Windows and Linux</li>
                                <li>Various VM sizes and types available</li>
                                <li>Can be scaled up/down or in/out</li>
                                <li>Pay for what you use (per minute billing)</li>
                            </ul>
                            <p><strong>VM Types:</strong></p>
                            <ul>
                                <li><strong>General Purpose:</strong> Balanced CPU-to-memory ratio</li>
                                <li><strong>Compute Optimized:</strong> High CPU-to-memory ratio</li>
                                <li><strong>Memory Optimized:</strong> High memory-to-CPU ratio</li>
                                <li><strong>Storage Optimized:</strong> High disk throughput and IO</li>
                                <li><strong>GPU:</strong> Specialized for graphics rendering and AI</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure App Service</h4>
                            <p><strong>What it is:</strong> Fully managed platform for building web apps, APIs, and mobile backends (PaaS)</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Support for .NET, Java, Node.js, Python, PHP</li>
                                <li>Built-in CI/CD integration</li>
                                <li>Auto-scaling and load balancing</li>
                                <li>SSL certificates and custom domains</li>
                                <li>Integrated monitoring and diagnostics</li>
                            </ul>
                            <p><strong>App Service Plans:</strong></p>
                            <ul>
                                <li><strong>Free/Shared:</strong> Development and testing</li>
                                <li><strong>Basic:</strong> Low traffic production apps</li>
                                <li><strong>Standard:</strong> Production workloads with autoscaling</li>
                                <li><strong>Premium:</strong> Enhanced performance and scale</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer saas">
                            <h4>Azure Functions (Serverless)</h4>
                            <p><strong>What it is:</strong> Event-driven, serverless compute service</p>
                            <p><strong>Key benefits:</strong></p>
                            <ul>
                                <li>Pay only for execution time</li>
                                <li>Automatic scaling based on demand</li>
                                <li>No server management required</li>
                                <li>Support for various triggers (HTTP, timer, storage)</li>
                                <li>Multiple programming languages supported</li>
                            </ul>
                            <p><strong>Common Use Cases:</strong></p>
                            <ul>
                                <li>API backends</li>
                                <li>Data processing</li>
                                <li>File processing</li>
                                <li>Scheduled tasks</li>
                                <li>IoT data processing</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Container Services:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Azure Container Instances (ACI)</h5>
                            <p>Fastest way to run containers without managing servers</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Kubernetes Service (AKS)</h5>
                            <p>Managed Kubernetes for container orchestration at scale</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Container Registry</h5>
                            <p>Private Docker registry for storing container images</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Web App for Containers</h5>
                            <p>Deploy containerized web apps using App Service</p>
                        </div>
                    </div>
                    
                    <h4>Compute Service Comparison:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Service</th>
                                <th>Type</th>
                                <th>Management</th>
                                <th>Best For</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Virtual Machines</td>
                                <td>IaaS</td>
                                <td>You manage OS</td>
                                <td>Legacy apps, full control</td>
                            </tr>
                            <tr>
                                <td>App Service</td>
                                <td>PaaS</td>
                                <td>Platform managed</td>
                                <td>Web apps, APIs</td>
                            </tr>
                            <tr>
                                <td>Functions</td>
                                <td>Serverless</td>
                                <td>Fully managed</td>
                                <td>Event-driven, microservices</td>
                            </tr>
                            <tr>
                                <td>Container Instances</td>
                                <td>CaaS</td>
                                <td>Container managed</td>
                                <td>Simple container deployment</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Choosing the Right Compute Service:</h4>
                        <p><strong>E-commerce Website Scenario:</strong></p>
                        <ul>
                            <li><strong>Frontend Web App:</strong> Azure App Service (easy deployment, scaling)</li>
                            <li><strong>Payment Processing:</strong> Azure Functions (event-driven, secure)</li>
                            <li><strong>Legacy Database:</strong> Azure VM (compatibility requirements)</li>
                            <li><strong>Microservices:</strong> Azure Kubernetes Service (container orchestration)</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure compute service is best for running event-driven code without managing infrastructure?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz7" value="a"> Azure Virtual Machines</label>
                            <label><input type="radio" name="quiz7" value="b"> Azure App Service</label>
                            <label><input type="radio" name="quiz7" value="c"> Azure Functions</label>
                        </div>
                        <button onclick="checkQuiz('quiz7', 'c')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'networking': {
            title: 'Azure Networking',
            content: `
                <div class="learning-content">
                    <h3>Azure Networking Services</h3>
                    <p>Azure networking services provide connectivity, security, and performance for your cloud resources.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Azure Virtual Network (VNet)</h4>
                            <p><strong>What it is:</strong> Fundamental building block for private networks in Azure</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Isolation and segmentation of resources</li>
                                <li>Communication between Azure resources</li>
                                <li>Communication with on-premises networks</li>
                                <li>Route network traffic and filter it</li>
                                <li>Connect virtual networks together</li>
                            </ul>
                            <p><strong>Components:</strong></p>
                            <ul>
                                <li><strong>Subnets:</strong> Divide VNet into smaller networks</li>
                                <li><strong>Network Security Groups:</strong> Filter traffic with security rules</li>
                                <li><strong>Route Tables:</strong> Control how traffic is routed</li>
                                <li><strong>Service Endpoints:</strong> Direct connection to Azure services</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure VPN Gateway</h4>
                            <p><strong>What it is:</strong> Connects on-premises networks to Azure VNets</p>
                            <p><strong>Connection Types:</strong></p>
                            <ul>
                                <li><strong>Site-to-Site:</strong> Connect entire on-premises network to Azure</li>
                                <li><strong>Point-to-Site:</strong> Connect individual devices to Azure</li>
                                <li><strong>VNet-to-VNet:</strong> Connect Azure VNets to each other</li>
                            </ul>
                            <p><strong>ExpressRoute (Alternative):</strong></p>
                            <ul>
                                <li>Private connection through connectivity partner</li>
                                <li>Higher bandwidth and reliability</li>
                                <li>More expensive than VPN</li>
                                <li>Doesn't go over public internet</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Load Balancing Services</h4>
                            <p><strong>Azure Load Balancer:</strong> Layer 4 (TCP/UDP) load balancer</p>
                            <ul>
                                <li>Distributes inbound traffic among healthy VMs</li>
                                <li>High availability and reliability</li>
                                <li>Internal and external load balancing</li>
                                <li>Health probes to monitor backend health</li>
                            </ul>
                            <p><strong>Azure Application Gateway:</strong> Layer 7 (HTTP/HTTPS) load balancer</p>
                            <ul>
                                <li>Web application firewall (WAF) capabilities</li>
                                <li>SSL termination and end-to-end SSL</li>
                                <li>URL-based routing and multi-site hosting</li>
                                <li>Cookie-based session affinity</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Additional Networking Services:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Azure DNS</h5>
                            <p>Host DNS domains and provide name resolution using Microsoft infrastructure</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure CDN</h5>
                            <p>Content delivery network for fast delivery of content to users worldwide</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Traffic Manager</h5>
                            <p>DNS-based traffic load balancer for global applications</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Firewall</h5>
                            <p>Cloud-native network security service with threat intelligence</p>
                        </div>
                    </div>
                    
                    <h4>Network Security:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Service</th>
                                <th>Type</th>
                                <th>Protection Level</th>
                                <th>Use Case</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Network Security Groups</td>
                                <td>Basic Firewall</td>
                                <td>Subnet/VM Level</td>
                                <td>Basic traffic filtering</td>
                            </tr>
                            <tr>
                                <td>Azure Firewall</td>
                                <td>Advanced Firewall</td>
                                <td>Network Level</td>
                                <td>Enterprise security</td>
                            </tr>
                            <tr>
                                <td>Application Gateway WAF</td>
                                <td>Web App Firewall</td>
                                <td>Application Level</td>
                                <td>Web application protection</td>
                            </tr>
                            <tr>
                                <td>DDoS Protection</td>
                                <td>DDoS Mitigation</td>
                                <td>Network Level</td>
                                <td>Attack protection</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Enterprise Network Architecture:</h4>
                        <p><strong>Multi-tier Web Application:</strong></p>
                        <ul>
                            <li><strong>Internet Gateway:</strong> Azure Application Gateway with WAF</li>
                            <li><strong>Web Tier:</strong> VMs in public subnet with NSG rules</li>
                            <li><strong>Application Tier:</strong> VMs in private subnet</li>
                            <li><strong>Database Tier:</strong> Azure SQL in dedicated subnet</li>
                            <li><strong>On-premises:</strong> Connected via VPN Gateway or ExpressRoute</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure service would you use to create a private network in Azure that can be divided into subnets?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz8" value="a"> Azure VPN Gateway</label>
                            <label><input type="radio" name="quiz8" value="b"> Azure Virtual Network</label>
                            <label><input type="radio" name="quiz8" value="c"> Azure Load Balancer</label>
                        </div>
                        <button onclick="checkQuiz('quiz8', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'storage': {
            title: 'Azure Storage Services',
            content: `
                <div class="learning-content">
                    <h3>Azure Storage Services</h3>
                    <p>Azure provides various storage solutions for different data types and access patterns.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Azure Blob Storage</h4>
                            <p><strong>What it is:</strong> Object storage service for unstructured data</p>
                            <p><strong>Blob Types:</strong></p>
                            <ul>
                                <li><strong>Block Blobs:</strong> Text and binary data (up to 4.7 TB)</li>
                                <li><strong>Append Blobs:</strong> Log files and streaming data</li>
                                <li><strong>Page Blobs:</strong> Virtual hard disk files for Azure VMs</li>
                            </ul>
                            <p><strong>Access Tiers:</strong></p>
                            <ul>
                                <li><strong>Hot:</strong> Frequently accessed data</li>
                                <li><strong>Cool:</strong> Infrequently accessed (30+ days)</li>
                                <li><strong>Archive:</strong> Rarely accessed (180+ days)</li>
                            </ul>
                            <p><strong>Use Cases:</strong> Images, videos, backups, data lakes, static websites</p>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure Files</h4>
                            <p><strong>What it is:</strong> Fully managed file shares accessible via SMB/NFS</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Access from Windows, Linux, and macOS</li>
                                <li>Can be mounted as network drives</li>
                                <li>Supports Azure AD authentication</li>
                                <li>Can be cached on-premises with Azure File Sync</li>
                                <li>Backup and restore capabilities</li>
                            </ul>
                            <p><strong>Performance Tiers:</strong></p>
                            <ul>
                                <li><strong>Standard:</strong> HDD-backed storage</li>
                                <li><strong>Premium:</strong> SSD-backed storage for high performance</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Azure Queue & Table Storage</h4>
                            <p><strong>Queue Storage:</strong> Message queuing service</p>
                            <ul>
                                <li>Store large numbers of messages</li>
                                <li>Messages up to 64 KB in size</li>
                                <li>Accessible via HTTP/HTTPS</li>
                                <li>Used for asynchronous processing</li>
                            </ul>
                            <p><strong>Table Storage:</strong> NoSQL key-value store</p>
                            <ul>
                                <li>Structured NoSQL data storage</li>
                                <li>Schema-less design</li>
                                <li>Fast queries using partition and row keys</li>
                                <li>Cost-effective for large amounts of data</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Storage Account Types:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>General Purpose v2</h5>
                            <p>Standard storage account type for most scenarios</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Premium Block Blobs</h5>
                            <p>Premium performance for high transaction rates</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Premium File Shares</h5>
                            <p>Premium performance for file shares</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Premium Page Blobs</h5>
                            <p>Premium performance for page blobs and VM disks</p>
                        </div>
                    </div>
                    
                    <h4>Redundancy Options:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Redundancy</th>
                                <th>Copies</th>
                                <th>Protection Against</th>
                                <th>Availability</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>LRS (Locally Redundant)</td>
                                <td>3 within single datacenter</td>
                                <td>Hardware failures</td>
                                <td>99.999999999% (11 9's)</td>
                            </tr>
                            <tr>
                                <td>ZRS (Zone Redundant)</td>
                                <td>3 across availability zones</td>
                                <td>Datacenter failures</td>
                                <td>99.9999999999% (12 9's)</td>
                            </tr>
                            <tr>
                                <td>GRS (Geo Redundant)</td>
                                <td>6 across two regions</td>
                                <td>Regional outages</td>
                                <td>99.99999999999999% (16 9's)</td>
                            </tr>
                            <tr>
                                <td>GZRS (Geo Zone Redundant)</td>
                                <td>6 with zone redundancy</td>
                                <td>Zone and region failures</td>
                                <td>99.99999999999999% (16 9's)</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <h4>Data Migration Options:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Azure Storage Explorer</h5>
                            <p>GUI tool for managing storage accounts and data</p>
                        </div>
                        <div class="benefit-item">
                            <h5>AzCopy</h5>
                            <p>Command-line utility for copying data to/from storage</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Data Box</h5>
                            <p>Physical device for transferring large amounts of data</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure File Sync</h5>
                            <p>Sync on-premises file servers with Azure Files</p>
                        </div>
                    </div>
                    
                    <div class="real-world-example">
                        <h4>Storage Solution Design:</h4>
                        <p><strong>Media Company Requirements:</strong></p>
                        <ul>
                            <li><strong>Video Files:</strong> Blob Storage (Hot tier for recent, Archive for old)</li>
                            <li><strong>Shared Editing:</strong> Azure Files for collaborative editing</li>
                            <li><strong>Processing Queue:</strong> Queue Storage for video processing jobs</li>
                            <li><strong>Metadata:</strong> Table Storage for video metadata and tags</li>
                            <li><strong>Redundancy:</strong> GRS for critical content, LRS for temporary files</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure storage service is best for storing unstructured data like images, videos, and documents?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz9" value="a"> Azure Files</label>
                            <label><input type="radio" name="quiz9" value="b"> Azure Blob Storage</label>
                            <label><input type="radio" name="quiz9" value="c"> Azure Table Storage</label>
                        </div>
                        <button onclick="checkQuiz('quiz9', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'identity-access': {
            title: 'Identity & Access Management',
            content: `
                <div class="learning-content">
                    <h3>Azure Identity & Access Management</h3>
                    <p>Learn how Azure protects and manages digital identities and access to resources.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Azure Active Directory (Azure AD)</h4>
                            <p><strong>What it is:</strong> Microsoft's cloud-based identity and access management service</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Single Sign-On (SSO) across applications</li>
                                <li>Multi-factor authentication (MFA)</li>
                                <li>Self-service password reset</li>
                                <li>Application integration (thousands of pre-integrated apps)</li>
                                <li>Device management</li>
                                <li>Conditional access policies</li>
                            </ul>
                            <p><strong>Azure AD vs On-premises AD:</strong></p>
                            <ul>
                                <li><strong>Azure AD:</strong> HTTP/HTTPS protocols, cloud-based, REST APIs</li>
                                <li><strong>On-premises AD:</strong> Kerberos/LDAP, domain controllers, forests</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Role-Based Access Control (RBAC)</h4>
                            <p><strong>What it is:</strong> Authorization system that provides fine-grained access management</p>
                            <p><strong>Key components:</strong></p>
                            <ul>
                                <li><strong>Security Principal:</strong> User, group, service principal, or managed identity</li>
                                <li><strong>Role Definition:</strong> Collection of permissions (read, write, delete)</li>
                                <li><strong>Scope:</strong> Set of resources the access applies to</li>
                                <li><strong>Role Assignment:</strong> Binding principal + role + scope</li>
                            </ul>
                            <p><strong>Built-in Roles:</strong></p>
                            <ul>
                                <li><strong>Owner:</strong> Full access including right to delegate access</li>
                                <li><strong>Contributor:</strong> Create and manage resources but can't grant access</li>
                                <li><strong>Reader:</strong> View existing resources only</li>
                                <li><strong>User Access Administrator:</strong> Manage user access to resources</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Multi-Factor Authentication (MFA)</h4>
                            <p><strong>What it is:</strong> Security process requiring multiple forms of verification</p>
                            <p><strong>Three factors of authentication:</strong></p>
                            <ul>
                                <li><strong>Something you know:</strong> Password, PIN, security questions</li>
                                <li><strong>Something you have:</strong> Phone, hardware token, smart card</li>
                                <li><strong>Something you are:</strong> Biometrics (fingerprint, face, voice)</li>
                            </ul>
                            <p><strong>Azure MFA Methods:</strong></p>
                            <ul>
                                <li>Microsoft Authenticator app</li>
                                <li>OATH hardware tokens</li>
                                <li>SMS text messages</li>
                                <li>Voice calls</li>
                                <li>App passwords for legacy applications</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Identity Protection Features:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Conditional Access</h5>
                            <p>Policies that enforce access controls based on conditions</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Identity Protection</h5>
                            <p>Detects identity-based risks and suspicious activities</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Privileged Identity Management</h5>
                            <p>Manage and monitor privileged access in Azure AD</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Access Reviews</h5>
                            <p>Regularly review and manage user access rights</p>
                        </div>
                    </div>
                    
                    <h4>Conditional Access Scenarios:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Condition</th>
                                <th>Example Policy</th>
                                <th>Action</th>
                                <th>Benefit</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Location</td>
                                <td>Access from outside office</td>
                                <td>Require MFA</td>
                                <td>Security</td>
                            </tr>
                            <tr>
                                <td>Device</td>
                                <td>Unmanaged device</td>
                                <td>Block access</td>
                                <td>Data protection</td>
                            </tr>
                            <tr>
                                <td>Risk Level</td>
                                <td>High-risk sign-in</td>
                                <td>Force password change</td>
                                <td>Threat prevention</td>
                            </tr>
                            <tr>
                                <td>Application</td>
                                <td>Sensitive app access</td>
                                <td>Require compliant device</td>
                                <td>Compliance</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Enterprise Identity Strategy:</h4>
                        <p><strong>Contoso Corp Implementation:</strong></p>
                        <ul>
                            <li><strong>Azure AD:</strong> Central identity provider for all cloud apps</li>
                            <li><strong>MFA:</strong> Required for all admin accounts and external access</li>
                            <li><strong>RBAC:</strong> Developers get Contributor on dev resources only</li>
                            <li><strong>Conditional Access:</strong> Block access from risky locations</li>
                            <li><strong>SSO:</strong> One login for Office 365, Salesforce, and custom apps</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure AD feature allows users to access multiple applications with a single set of credentials?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz10" value="a"> Multi-Factor Authentication</label>
                            <label><input type="radio" name="quiz10" value="b"> Single Sign-On (SSO)</label>
                            <label><input type="radio" name="quiz10" value="c"> Role-Based Access Control</label>
                        </div>
                        <button onclick="checkQuiz('quiz10', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'network-security': {
            title: 'Network Security',
            content: `
                <div class="learning-content">
                    <h3>Azure Network Security</h3>
                    <p>Comprehensive network security services to protect your Azure infrastructure and applications.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Network Security Groups (NSGs)</h4>
                            <p><strong>What it is:</strong> Basic firewall that filters network traffic to and from Azure resources</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Applied at subnet or network interface level</li>
                                <li>Default and custom security rules</li>
                                <li>Allow or deny traffic based on 5-tuple</li>
                                <li>Source/destination IP, port, and protocol</li>
                                <li>Priority-based rule processing (100-4096)</li>
                            </ul>
                            <p><strong>Default Rules:</strong></p>
                            <ul>
                                <li><strong>AllowVNetInBound:</strong> Allow traffic within VNet</li>
                                <li><strong>AllowAzureLoadBalancerInBound:</strong> Allow health probes</li>
                                <li><strong>DenyAllInBound:</strong> Deny all other inbound traffic</li>
                                <li><strong>AllowVNetOutBound:</strong> Allow outbound within VNet</li>
                                <li><strong>AllowInternetOutBound:</strong> Allow outbound to internet</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure Firewall</h4>
                            <p><strong>What it is:</strong> Cloud-native network security service with advanced threat protection</p>
                            <p><strong>Key capabilities:</strong></p>
                            <ul>
                                <li>Fully qualified domain name (FQDN) filtering</li>
                                <li>Network and application rule collections</li>
                                <li>Threat intelligence-based filtering</li>
                                <li>Outbound SNAT and inbound DNAT support</li>
                                <li>Integration with Azure Monitor for logging</li>
                                <li>High availability with multiple availability zones</li>
                            </ul>
                            <p><strong>Rule Types:</strong></p>
                            <ul>
                                <li><strong>Application Rules:</strong> FQDN-based filtering (HTTP/HTTPS)</li>
                                <li><strong>Network Rules:</strong> Layer 3/4 filtering (IP, port, protocol)</li>
                                <li><strong>NAT Rules:</strong> Inbound connection translation</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Azure DDoS Protection</h4>
                            <p><strong>What it is:</strong> Service that protects Azure applications from distributed denial-of-service attacks</p>
                            <p><strong>Protection Tiers:</strong></p>
                            <ul>
                                <li><strong>Basic:</strong> Automatically enabled for all Azure customers</li>
                                <li><strong>Standard:</strong> Enhanced protection with attack analytics</li>
                            </ul>
                            <p><strong>Standard Features:</strong></p>
                            <ul>
                                <li>Always-on traffic monitoring</li>
                                <li>Real-time attack metrics and alerts</li>
                                <li>Attack analytics and post-attack reports</li>
                                <li>Access to DDoS Rapid Response experts</li>
                                <li>Cost protection against DDoS-related scale-out</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Web Application Security:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Web Application Firewall (WAF)</h5>
                            <p>Protects web applications from common exploits and vulnerabilities</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Application Gateway</h5>
                            <p>Layer 7 load balancer with integrated WAF capabilities</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Front Door</h5>
                            <p>Global load balancer with WAF and DDoS protection</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Sentinel</h5>
                            <p>Cloud-native SIEM with threat detection and response</p>
                        </div>
                    </div>
                    
                    <h4>Security Best Practices:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Security Layer</th>
                                <th>Azure Service</th>
                                <th>Protection Type</th>
                                <th>Use Case</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Network Perimeter</td>
                                <td>Azure Firewall</td>
                                <td>Advanced firewall</td>
                                <td>Hub network protection</td>
                            </tr>
                            <tr>
                                <td>Network Subnet</td>
                                <td>Network Security Groups</td>
                                <td>Basic firewall</td>
                                <td>Subnet-level filtering</td>
                            </tr>
                            <tr>
                                <td>Application</td>
                                <td>WAF</td>
                                <td>Web application firewall</td>
                                <td>HTTP/HTTPS protection</td>
                            </tr>
                            <tr>
                                <td>Availability</td>
                                <td>DDoS Protection</td>
                                <td>Attack mitigation</td>
                                <td>Service availability</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <h4>Defense in Depth Strategy:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Physical Security</h5>
                            <p>Microsoft-managed datacenter security</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Identity & Access</h5>
                            <p>Azure AD with MFA and RBAC</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Perimeter</h5>
                            <p>Azure Firewall and DDoS Protection</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Network</h5>
                            <p>NSGs and network segmentation</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Compute</h5>
                            <p>Antimalware and endpoint protection</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Application</h5>
                            <p>WAF and secure coding practices</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Data</h5>
                            <p>Encryption at rest and in transit</p>
                        </div>
                    </div>
                    
                    <div class="real-world-example">
                        <h4>Multi-Layer Security Implementation:</h4>
                        <p><strong>E-commerce Platform Security:</strong></p>
                        <ul>
                            <li><strong>Internet Edge:</strong> Azure Front Door with WAF for global protection</li>
                            <li><strong>Hub Network:</strong> Azure Firewall for centralized security policies</li>
                            <li><strong>Web Tier:</strong> Application Gateway with WAF for web apps</li>
                            <li><strong>App Tier:</strong> NSGs restricting traffic between subnets</li>
                            <li><strong>Data Tier:</strong> Private endpoints and service endpoints</li>
                            <li><strong>Monitoring:</strong> Azure Sentinel for threat detection</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure service provides basic firewall functionality at the subnet and network interface level?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz11" value="a"> Azure Firewall</label>
                            <label><input type="radio" name="quiz11" value="b"> Network Security Groups</label>
                            <label><input type="radio" name="quiz11" value="c"> Web Application Firewall</label>
                        </div>
                        <button onclick="checkQuiz('quiz11', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'compliance': {
            title: 'Compliance & Trust',
            content: `
                <div class="learning-content">
                    <h3>Azure Compliance & Trust</h3>
                    <p>Learn how Microsoft Azure helps organizations meet regulatory requirements and maintain trust.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Microsoft Trust Center</h4>
                            <p><strong>What it is:</strong> Central resource for Azure security, privacy, and compliance information</p>
                            <p><strong>Key resources:</strong></p>
                            <ul>
                                <li>Security practices and controls documentation</li>
                                <li>Privacy policies and data handling practices</li>
                                <li>Compliance certifications and attestations</li>
                                <li>Transparency reports and audit results</li>
                                <li>Regional compliance offerings</li>
                            </ul>
                            <p><strong>Access:</strong> https://www.microsoft.com/trust-center</p>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Azure Compliance Manager</h4>
                            <p><strong>What it is:</strong> Tool to help assess and manage compliance across Azure services</p>
                            <p><strong>Key features:</strong></p>
                            <ul>
                                <li>Compliance posture dashboard</li>
                                <li>Risk assessment tools</li>
                                <li>Workflow capabilities for compliance tasks</li>
                                <li>Evidence collection and management</li>
                                <li>Regulatory mapping and gap analysis</li>
                            </ul>
                            <p><strong>Benefits:</strong></p>
                            <ul>
                                <li>Simplified compliance monitoring</li>
                                <li>Automated compliance scoring</li>
                                <li>Actionable recommendations</li>
                                <li>Built-in compliance templates</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Azure Policy & Blueprints</h4>
                            <p><strong>Azure Policy:</strong> Service to create, assign, and manage policies</p>
                            <ul>
                                <li>Enforce organizational standards and compliance</li>
                                <li>Assess compliance across resources</li>
                                <li>Built-in and custom policy definitions</li>
                                <li>Automatic remediation capabilities</li>
                            </ul>
                            <p><strong>Azure Blueprints:</strong> Declarative way to orchestrate deployment</p>
                            <ul>
                                <li>Package of artifacts (policies, roles, templates)</li>
                                <li>Versioned and trackable deployments</li>
                                <li>Compliance-ready environments</li>
                                <li>Governance at scale</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Major Compliance Certifications:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>SOC (Service Organization Control)</h5>
                            <p>SOC 1, 2, and 3 reports for security and availability</p>
                        </div>
                        <div class="benefit-item">
                            <h5>ISO Standards</h5>
                            <p>ISO 27001, 27017, 27018 for information security</p>
                        </div>
                        <div class="benefit-item">
                            <h5>GDPR</h5>
                            <p>General Data Protection Regulation for EU data privacy</p>
                        </div>
                        <div class="benefit-item">
                            <h5>HIPAA</h5>
                            <p>Health Insurance Portability and Accountability Act</p>
                        </div>
                        <div class="benefit-item">
                            <h5>FedRAMP</h5>
                            <p>Federal Risk and Authorization Management Program</p>
                        </div>
                        <div class="benefit-item">
                            <h5>PCI DSS</h5>
                            <p>Payment Card Industry Data Security Standard</p>
                        </div>
                    </div>
                    
                    <h4>Regional Compliance Offerings:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Region</th>
                                <th>Key Standards</th>
                                <th>Industry Focus</th>
                                <th>Data Residency</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>United States</td>
                                <td>FedRAMP, FISMA, HIPAA</td>
                                <td>Government, Healthcare</td>
                                <td>US datacenters</td>
                            </tr>
                            <tr>
                                <td>European Union</td>
                                <td>GDPR, ISO 27001, EN 301549</td>
                                <td>Privacy, Accessibility</td>
                                <td>EU datacenters</td>
                            </tr>
                            <tr>
                                <td>United Kingdom</td>
                                <td>UK GDPR, G-Cloud</td>
                                <td>Government, Public Sector</td>
                                <td>UK datacenters</td>
                            </tr>
                            <tr>
                                <td>Asia Pacific</td>
                                <td>CSA STAR, MTCS, IRAP</td>
                                <td>Financial Services</td>
                                <td>Regional datacenters</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <h4>Privacy and Data Protection:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Data Classification</h5>
                            <p>Identify and classify sensitive data across Azure services</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Data Loss Prevention</h5>
                            <p>Prevent accidental sharing of sensitive information</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Information Protection</h5>
                            <p>Label, classify, and protect documents and emails</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Advanced Threat Protection</h5>
                            <p>Detect and respond to advanced persistent threats</p>
                        </div>
                    </div>
                    
                    <h4>Audit and Reporting:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Azure Activity Log</h5>
                            <p>Track subscription-level events and resource changes</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Security Center</h5>
                            <p>Unified security management with compliance dashboard</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Monitor</h5>
                            <p>Comprehensive monitoring with log analytics</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Compliance Reports</h5>
                            <p>Automated compliance reporting and evidence collection</p>
                        </div>
                    </div>
                    
                    <div class="real-world-example">
                        <h4>Healthcare Compliance Example:</h4>
                        <p><strong>Hospital implementing HIPAA compliance:</strong></p>
                        <ul>
                            <li><strong>Data Encryption:</strong> Azure Key Vault for encryption key management</li>
                            <li><strong>Access Control:</strong> Azure AD with MFA for healthcare workers</li>
                            <li><strong>Audit Trails:</strong> Azure Monitor and Log Analytics for compliance logging</li>
                            <li><strong>Data Backup:</strong> Azure Backup with geo-redundant storage</li>
                            <li><strong>Network Security:</strong> VNets with NSGs and private endpoints</li>
                            <li><strong>Compliance Monitoring:</strong> Azure Security Center for continuous assessment</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure resource provides centralized information about Microsoft's security, privacy, and compliance practices?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz12" value="a"> Azure Security Center</label>
                            <label><input type="radio" name="quiz12" value="b"> Microsoft Trust Center</label>
                            <label><input type="radio" name="quiz12" value="c"> Azure Policy</label>
                        </div>
                        <button onclick="checkQuiz('quiz12', 'b')">Check Answer</button>
                    </div>
                </div>
            `
        },
        'cost-management': {
            title: 'Cost Management & SLAs',
            content: `
                <div class="learning-content">
                    <h3>Azure Cost Management & SLAs</h3>
                    <p>Learn how to optimize costs and understand service level agreements in Azure.</p>
                    
                    <div class="service-model-stack">
                        <div class="service-layer saas">
                            <h4>Azure Pricing Models</h4>
                            <p><strong>Pay-As-You-Go:</strong> Standard pricing model</p>
                            <ul>
                                <li>Pay only for resources you use</li>
                                <li>No upfront costs or termination fees</li>
                                <li>Per-minute or per-hour billing</li>
                                <li>Great for variable or unpredictable workloads</li>
                            </ul>
                            <p><strong>Reserved Instances:</strong> Commit to long-term usage</p>
                            <ul>
                                <li>1 or 3-year commitments</li>
                                <li>Up to 70% savings compared to pay-as-you-go</li>
                                <li>Available for VMs, SQL databases, Cosmos DB</li>
                                <li>Can exchange or cancel with penalties</li>
                            </ul>
                            <p><strong>Spot Pricing:</strong> Use spare Azure capacity</p>
                            <ul>
                                <li>Up to 90% savings for interruptible workloads</li>
                                <li>Azure can reclaim VMs with 30-second notice</li>
                                <li>Great for batch processing, testing, development</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer paas">
                            <h4>Cost Management Tools</h4>
                            <p><strong>Azure Pricing Calculator:</strong> Estimate costs before deployment</p>
                            <ul>
                                <li>Configure services and get pricing estimates</li>
                                <li>Compare different configurations</li>
                                <li>Export estimates for planning</li>
                                <li>Available at: https://azure.microsoft.com/pricing/calculator/</li>
                            </ul>
                            <p><strong>Total Cost of Ownership (TCO) Calculator:</strong></p>
                            <ul>
                                <li>Compare on-premises costs with Azure</li>
                                <li>Include hidden costs (power, cooling, IT labor)</li>
                                <li>Project savings over time</li>
                                <li>Available at: https://azure.microsoft.com/pricing/tco/</li>
                            </ul>
                            <p><strong>Azure Cost Management + Billing:</strong></p>
                            <ul>
                                <li>Monitor and analyze actual spending</li>
                                <li>Set budgets and alerts</li>
                                <li>Identify cost optimization opportunities</li>
                                <li>Track spending across departments/projects</li>
                            </ul>
                        </div>
                        
                        <div class="service-layer iaas">
                            <h4>Service Level Agreements (SLAs)</h4>
                            <p><strong>What is an SLA:</strong> Microsoft's commitment to service availability and performance</p>
                            <p><strong>Key SLA Metrics:</strong></p>
                            <ul>
                                <li><strong>Uptime Percentage:</strong> Time service is available (99.9% = 8.76 hours downtime/year)</li>
                                <li><strong>Performance Targets:</strong> Response times, throughput</li>
                                <li><strong>Service Credits:</strong> Compensation for SLA breaches</li>
                            </ul>
                            <p><strong>Common Azure SLAs:</strong></p>
                            <ul>
                                <li><strong>Virtual Machines:</strong> 99.9% (single instance), 99.95% (availability set)</li>
                                <li><strong>App Service:</strong> 99.95%</li>
                                <li><strong>Azure SQL Database:</strong> 99.99%</li>
                                <li><strong>Storage:</strong> 99.9% (read), 99% (write)</li>
                            </ul>
                        </div>
                    </div>
                    
                    <h4>Cost Optimization Strategies:</h4>
                    <div class="benefit-grid">
                        <div class="benefit-item">
                            <h5>Right-sizing</h5>
                            <p>Choose appropriate VM sizes and scale resources to match demand</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Auto-scaling</h5>
                            <p>Automatically scale resources up/down based on demand</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Reserved Capacity</h5>
                            <p>Commit to long-term usage for significant discounts</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Azure Hybrid Benefit</h5>
                            <p>Use existing Windows Server/SQL licenses in Azure</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Dev/Test Pricing</h5>
                            <p>Special rates for development and testing workloads</p>
                        </div>
                        <div class="benefit-item">
                            <h5>Resource Tagging</h5>
                            <p>Tag resources for better cost tracking and allocation</p>
                        </div>
                    </div>
                    
                    <h4>SLA Calculation Examples:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Architecture</th>
                                <th>Individual SLAs</th>
                                <th>Composite SLA</th>
                                <th>Monthly Downtime</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Single VM</td>
                                <td>99.9%</td>
                                <td>99.9%</td>
                                <td>43.2 minutes</td>
                            </tr>
                            <tr>
                                <td>Two VMs (Availability Set)</td>
                                <td>99.95%</td>
                                <td>99.95%</td>
                                <td>21.6 minutes</td>
                            </tr>
                            <tr>
                                <td>Web App + SQL Database</td>
                                <td>99.95% × 99.99%</td>
                                <td>99.94%</td>
                                <td>25.9 minutes</td>
                            </tr>
                            <tr>
                                <td>Load Balanced Multi-Region</td>
                                <td>99.99% + (100% - 99.99%)</td>
                                <td>99.9999%</td>
                                <td>2.6 seconds</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <h4>Factors Affecting Costs:</h4>
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th>Factor</th>
                                <th>Impact</th>
                                <th>Optimization</th>
                                <th>Example</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Resource Type</td>
                                <td>Different services have different pricing</td>
                                <td>Choose appropriate service type</td>
                                <td>Functions vs VMs for processing</td>
                            </tr>
                            <tr>
                                <td>Usage</td>
                                <td>More usage = higher costs</td>
                                <td>Scale down during off-hours</td>
                                <td>Auto-scale web apps</td>
                            </tr>
                            <tr>
                                <td>Location</td>
                                <td>Prices vary by Azure region</td>
                                <td>Deploy in cost-effective regions</td>
                                <td>Central US vs Japan East</td>
                            </tr>
                            <tr>
                                <td>Traffic</td>
                                <td>Bandwidth charges for data transfer</td>
                                <td>Use CDN, minimize cross-region traffic</td>
                                <td>Azure CDN for static content</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div class="real-world-example">
                        <h4>Cost Optimization Case Study:</h4>
                        <p><strong>E-commerce company reduces Azure costs by 40%:</strong></p>
                        <ul>
                            <li><strong>Reserved Instances:</strong> 3-year commitment for production VMs saved 60%</li>
                            <li><strong>Auto-scaling:</strong> Reduced VM count during off-peak hours</li>
                            <li><strong>Storage Optimization:</strong> Moved old data to cool/archive tiers</li>
                            <li><strong>Azure Hybrid Benefit:</strong> Used existing Windows licenses</li>
                            <li><strong>Right-sizing:</strong> Analyzed usage and downsized over-provisioned resources</li>
                            <li><strong>Monitoring:</strong> Set up budget alerts to track spending</li>
                        </ul>
                    </div>
                    
                    <div class="quiz-section">
                        <h4>Quick Check:</h4>
                        <p>Which Azure pricing model offers the highest potential savings but may interrupt workloads?</p>
                        <div class="quiz-options">
                            <label><input type="radio" name="quiz13" value="a"> Pay-as-you-go</label>
                            <label><input type="radio" name="quiz13" value="b"> Reserved Instances</label>
                            <label><input type="radio" name="quiz13" value="c"> Spot Pricing</label>
                        </div>
                        <button onclick="checkQuiz('quiz13', 'c')">Check Answer</button>
                    </div>
                </div>
            `
        }
        // Add more module content here...
    };

    return moduleData[moduleId] || { title: 'Module Not Found', content: '<p>Content not available</p>' };
}

// Test questions data
function getTestQuestions() {
    return [
        {
            question: "Which cloud service model provides the highest level of control over the underlying infrastructure?",
            options: [
                "Software as a Service (SaaS)",
                "Platform as a Service (PaaS)",
                "Infrastructure as a Service (IaaS)",
                "Function as a Service (FaaS)"
            ],
            correct: 2,
            topic: "Cloud Concepts"
        },
        {
            question: "What is the primary benefit of cloud elasticity?",
            options: [
                "Reduced security risks",
                "Automatic scaling based on demand",
                "Lower upfront costs",
                "Improved application performance"
            ],
            correct: 1,
            topic: "Cloud Concepts"
        },
        {
            question: "In the shared responsibility model, who is responsible for guest OS patches in Azure Virtual Machines?",
            options: [
                "Microsoft",
                "The customer",
                "Both Microsoft and customer",
                "Third-party vendors"
            ],
            correct: 1,
            topic: "Security"
        },
        {
            question: "Which Azure service is an example of Platform as a Service (PaaS)?",
            options: [
                "Azure Virtual Machines",
                "Azure Storage",
                "Azure App Service",
                "Azure Active Directory"
            ],
            correct: 2,
            topic: "Core Services"
        },
        {
            question: "What does Azure Resource Manager (ARM) primarily help with?",
            options: [
                "Monitoring application performance",
                "Managing and deploying Azure resources",
                "Securing network traffic",
                "Backing up data"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "Which deployment model allows organizations to keep sensitive data on-premises while using cloud services for other workloads?",
            options: [
                "Public cloud",
                "Private cloud",
                "Hybrid cloud",
                "Community cloud"
            ],
            correct: 2,
            topic: "Cloud Concepts"
        },
        {
            question: "What is the purpose of Azure Active Directory (Azure AD)?",
            options: [
                "File storage and sharing",
                "Identity and access management",
                "Virtual machine hosting",
                "Database management"
            ],
            correct: 1,
            topic: "Security"
        },
        {
            question: "Which Azure storage service is optimized for storing large amounts of unstructured data?",
            options: [
                "Azure Files",
                "Azure Blob Storage",
                "Azure Table Storage",
                "Azure Queue Storage"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "What is the minimum percentage uptime guaranteed by most Azure SLAs?",
            options: [
                "95%",
                "98%",
                "99%",
                "99.9%"
            ],
            correct: 3,
            topic: "Security"
        },
        {
            question: "Which tool would you use to estimate the cost of Azure services before deployment?",
            options: [
                "Azure Cost Management",
                "Azure Pricing Calculator",
                "Azure Advisor",
                "Azure Monitor"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "Which Azure service provides serverless compute functionality?",
            options: [
                "Azure Virtual Machines",
                "Azure Functions",
                "Azure Container Instances",
                "Azure Kubernetes Service"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "What is the purpose of Azure Resource Manager (ARM) templates?",
            options: [
                "Monitor application performance",
                "Deploy and manage Azure resources declaratively",
                "Secure network traffic",
                "Store application data"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "Which Azure networking service allows you to connect your on-premises network to Azure?",
            options: [
                "Azure Load Balancer",
                "Azure Application Gateway",
                "Azure VPN Gateway",
                "Azure Traffic Manager"
            ],
            correct: 2,
            topic: "Core Services"
        },
        {
            question: "What is the difference between horizontal and vertical scaling?",
            options: [
                "Horizontal adds more power, vertical adds more instances",
                "Horizontal adds more instances, vertical adds more power",
                "There is no difference",
                "Horizontal is for VMs, vertical is for containers"
            ],
            correct: 1,
            topic: "Cloud Concepts"
        },
        {
            question: "Which Azure storage type is best for storing large amounts of unstructured data like videos and images?",
            options: [
                "Azure Files",
                "Azure Blob Storage",
                "Azure Table Storage",
                "Azure Queue Storage"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "What does RPO stand for in disaster recovery?",
            options: [
                "Recovery Point Objective",
                "Recovery Process Optimization",
                "Redundant Primary Operations",
                "Regional Protection Override"
            ],
            correct: 0,
            topic: "Cloud Concepts"
        },
        {
            question: "Which Azure service provides identity and access management?",
            options: [
                "Azure Key Vault",
                "Azure Active Directory",
                "Azure Security Center",
                "Azure Sentinel"
            ],
            correct: 1,
            topic: "Security"
        },
        {
            question: "What is the maximum number of Azure regions a single subscription can use?",
            options: [
                "5 regions",
                "10 regions",
                "50 regions",
                "No limit"
            ],
            correct: 3,
            topic: "Core Services"
        },
        {
            question: "Which compliance certification demonstrates Azure's commitment to protecting EU citizens' data?",
            options: [
                "SOC 2",
                "ISO 27001",
                "GDPR",
                "HIPAA"
            ],
            correct: 2,
            topic: "Security"
        },
        {
            question: "What is the purpose of Azure Availability Zones?",
            options: [
                "Reduce costs",
                "Improve performance",
                "Provide high availability",
                "Increase storage capacity"
            ],
            correct: 2,
            topic: "Core Services"
        },
        {
            question: "Which pricing model allows you to pay for Azure services in advance for discounted rates?",
            options: [
                "Pay-as-you-go",
                "Reserved Instances",
                "Spot Pricing",
                "Free Tier"
            ],
            correct: 1,
            topic: "Security"
        },
        {
            question: "What is the primary purpose of Azure Resource Groups?",
            options: [
                "Physical grouping of servers",
                "Logical container for resources",
                "Billing separation",
                "Security boundary"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "Which Azure service is best for hosting a simple static website?",
            options: [
                "Azure Virtual Machines",
                "Azure App Service",
                "Azure Storage (Static Website)",
                "Azure Container Instances"
            ],
            correct: 2,
            topic: "Core Services"
        },
        {
            question: "What does the term 'Infrastructure as Code' mean?",
            options: [
                "Writing code that runs on infrastructure",
                "Managing infrastructure through code and automation",
                "Replacing infrastructure with code",
                "Coding languages for infrastructure"
            ],
            correct: 1,
            topic: "Cloud Concepts"
        },
        {
            question: "Which Azure service provides real-time analytics on streaming data?",
            options: [
                "Azure Data Factory",
                "Azure Stream Analytics",
                "Azure SQL Database",
                "Azure Cosmos DB"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "What is the purpose of Azure Multi-Factor Authentication (MFA)?",
            options: [
                "Encrypt data at rest",
                "Provide additional security for user sign-ins",
                "Monitor network traffic",
                "Backup user data"
            ],
            correct: 1,
            topic: "Security"
        },
        {
            question: "Which Azure service allows you to create and manage virtual networks?",
            options: [
                "Azure VNet",
                "Azure Load Balancer",
                "Azure DNS",
                "Azure CDN"
            ],
            correct: 0,
            topic: "Core Services"
        },
        {
            question: "What is the difference between Azure public and private endpoints?",
            options: [
                "Public endpoints are faster",
                "Public endpoints are accessible from internet, private endpoints are not",
                "Private endpoints cost more",
                "No difference"
            ],
            correct: 1,
            topic: "Security"
        },
        {
            question: "Which Azure service provides DNS hosting?",
            options: [
                "Azure Traffic Manager",
                "Azure DNS",
                "Azure Load Balancer",
                "Azure Application Gateway"
            ],
            correct: 1,
            topic: "Core Services"
        },
        {
            question: "What is the primary benefit of using Azure managed services?",
            options: [
                "Lower costs",
                "Better performance",
                "Reduced operational overhead",
                "More control"
            ],
            correct: 2,
            topic: "Cloud Concepts"
        }
        // Additional questions can be added to reach 60+ for comprehensive testing
    ];
}

// Quiz functionality
function checkQuiz(quizName, correctAnswer) {
    const selected = document.querySelector(`input[name="${quizName}"]:checked`);
    const button = event.target;

    if (!selected) {
        showNotification('Please select an answer first!', 'warning');
        return;
    }

    const isCorrect = selected.value === correctAnswer;
    button.textContent = isCorrect ? 'Correct! ✓' : 'Incorrect ✗';
    button.className = isCorrect ? 'btn-success' : 'btn-danger';
    button.disabled = true;

    if (isCorrect) {
        showNotification('Correct answer!', 'success');
    } else {
        showNotification('Incorrect. The correct answer is highlighted.', 'error');
    }
}