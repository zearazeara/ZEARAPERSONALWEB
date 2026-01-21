// Main Application Controller
class ZearaPortfolio {
    constructor() {
        this.currentSection = 'home';
        this.isEditMode = false;
        this.galleryItems = [];
        this.portfolioItems = [];
        this.educationItems = [];
        this.sketchData = {};
        this.settings = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeComponents();
        this.loadData();
        this.showSection('home');
        this.setupFileUploads();
        this.setupDragAndDrop();
        this.hidePreloader();
        
        // Initialize language manager
        window.languageManager = new LanguageManager();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Edit Mode Toggle
        document.getElementById('editToggle').addEventListener('click', () => {
            this.toggleEditMode();
        });

        // Mobile Menu
        document.getElementById('menuToggle').addEventListener('click', () => {
            document.getElementById('mobileNav').classList.add('active');
        });

        document.getElementById('closeNav').addEventListener('click', () => {
            document.getElementById('mobileNav').classList.remove('active');
        });

        // Profile Image Upload
        document.getElementById('imageUploadOverlay').addEventListener('click', () => {
            this.showImageUploadModal();
        });

        // View Portfolio Button
        document.getElementById('viewPortfolio')?.addEventListener('click', () => {
            this.showSection('portfolio');
        });

        // Download CV
        document.getElementById('downloadCV')?.addEventListener('click', () => {
            this.downloadCV();
        });

        // Save Biodata
        document.getElementById('saveBiodata')?.addEventListener('click', () => {
            this.saveBiodata();
        });

        // Reset Biodata
        document.getElementById('resetBiodata')?.addEventListener('click', () => {
            this.resetBiodata();
        });

        // Add Education Form
        document.getElementById('addEducationForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addEducationItem();
        });

        // Add Portfolio Form
        document.getElementById('addPortfolioForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addPortfolioItem();
        });

        // Contact Form
        document.getElementById('contactForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendContactMessage();
        });

        // Save Settings
        document.getElementById('saveSettings')?.addEventListener('click', () => {
            this.saveSettings();
        });

        // Upload Buttons
        document.getElementById('uploadFromDevice')?.addEventListener('click', () => {
            document.getElementById('galleryFileInput').click();
        });

        document.getElementById('uploadFromURL')?.addEventListener('click', () => {
            this.showURLUploadModal();
        });

        // Initialize filter buttons
        this.initFilterButtons();
        this.initGalleryFilter();
        this.initSketchTabs();
    }

    initializeComponents() {
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
        }

        // Load settings
        this.loadSettings();

        // Initialize animations
        this.initAnimations();

        // Initialize Intersection Observer
        this.initIntersectionObserver();

        // Set current year in footer
        document.querySelector('.footer-copyright').innerHTML = 
            `© ${new Date().getFullYear()} Zeara's Portfolio. <span data-i18n="footer.rights">All rights reserved.</span>`;
    }

    initAnimations() {
        // Add CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .animate {
                animation: fadeInUp 0.6s ease forwards;
            }
        `;
        document.head.appendChild(style);
    }

    initIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px'
        });

        // Observe all cards and sections
        document.querySelectorAll('.biodata-card, .portfolio-item, .gallery-item, .sketch-item, .contact-card, .settings-card').forEach(el => {
            observer.observe(el);
        });
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
            this.currentSection = sectionId;
            
            // Update navigation
            document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
                link.classList.remove('active');
                const linkSection = link.getAttribute('data-section');
                if (linkSection === sectionId) {
                    link.classList.add('active');
                }
            });

            // Close mobile menu
            document.getElementById('mobileNav').classList.remove('active');

            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Load section data if needed
            this.loadSectionData(sectionId);
        }
    }

    loadSectionData(sectionId) {
        switch(sectionId) {
            case 'education':
                this.loadEducationItems();
                break;
            case 'portfolio':
                this.loadPortfolioItems();
                break;
            case 'gallery':
                this.loadGalleryItems();
                break;
            case 'sketch':
                this.loadSketchData();
                break;
        }
    }

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        
        // Update theme setting
        if (document.getElementById('themeSetting')) {
            document.getElementById('themeSetting').value = isDarkMode ? 'dark' : 'light';
        }
        
        this.showToast(`Switched to ${isDarkMode ? 'dark' : 'light'} mode`, 'success');
    }

    toggleEditMode() {
        this.isEditMode = !this.isEditMode;
        const editToggle = document.getElementById('editToggle');
        
        if (this.isEditMode) {
            editToggle.innerHTML = '<i class="fas fa-check"></i> Exit Edit Mode';
            editToggle.classList.add('active');
            this.enableEditMode();
            this.showToast('Edit mode enabled', 'info');
        } else {
            editToggle.innerHTML = '<i class="fas fa-edit"></i> Edit Mode';
            editToggle.classList.remove('active');
            this.disableEditMode();
            this.showToast('Edit mode disabled', 'info');
        }
    }

    enableEditMode() {
        // Show edit forms
        document.querySelectorAll('.biodata-form, .education-form, .portfolio-form, .gallery-upload').forEach(el => {
            el.style.display = 'block';
        });
        
        // Hide display elements
        document.querySelectorAll('.biodata-display').forEach(el => {
            el.style.display = 'none';
        });
        
        // Show delete buttons
        document.querySelectorAll('.delete-btn').forEach(el => {
            el.style.display = 'block';
        });
        
        // Enable sortable for portfolio and gallery
        this.enableSortable();
    }

    disableEditMode() {
        // Hide edit forms
        document.querySelectorAll('.biodata-form, .education-form, .portfolio-form, .gallery-upload').forEach(el => {
            el.style.display = 'none';
        });
        
        // Show display elements
        document.querySelectorAll('.biodata-display').forEach(el => {
            el.style.display = 'block';
        });
        
        // Hide delete buttons
        document.querySelectorAll('.delete-btn').forEach(el => {
            el.style.display = 'none';
        });
    }

    loadData() {
        // Load all data from localStorage
        this.loadBiodata();
        this.loadEducationItems();
        this.loadPortfolioItems();
        this.loadGalleryItems();
        this.loadSketchData();
        this.loadSettings();
    }

    loadBiodata() {
        const savedBiodata = localStorage.getItem('biodata');
        if (savedBiodata) {
            const biodata = JSON.parse(savedBiodata);
            
            // Update form values
            document.getElementById('editName').value = biodata.name || 'Zahra Aulia Jamil';
            document.getElementById('editBirth').value = biodata.birth || 'Magetan, 5 November 2007';
            document.getElementById('editStatus').value = biodata.status || 'student';
            document.getElementById('editEmail').value = biodata.email || 'zahra@email.com';
            document.getElementById('editPhone').value = biodata.phone || '+62 812 3456 7890';
            document.getElementById('editNationality').value = biodata.nationality || 'Indonesian';
            document.getElementById('editAddress').value = biodata.address || 'Magetan, East Java, Indonesia';
            document.getElementById('editBio').value = biodata.bio || 'A passionate student with a deep interest in art and design. Currently pursuing education while developing creative skills through various projects and collaborations.';
            
            // Update display values
            this.updateBiodataDisplay();
        }
    }

    updateBiodataDisplay() {
        document.getElementById('displayName').textContent = document.getElementById('editName').value;
        document.getElementById('displayBirth').textContent = document.getElementById('editBirth').value;
        document.getElementById('displayStatus').textContent = document.getElementById('editStatus').value;
        document.getElementById('displayEmail').textContent = document.getElementById('editEmail').value;
        document.getElementById('displayPhone').textContent = document.getElementById('editPhone').value;
        document.getElementById('displayNationality').textContent = document.getElementById('editNationality').value;
        document.getElementById('displayAddress').textContent = document.getElementById('editAddress').value;
        document.getElementById('displayBio').textContent = document.getElementById('editBio').value;
    }

    saveBiodata() {
        const biodata = {
            name: document.getElementById('editName').value,
            birth: document.getElementById('editBirth').value,
            status: document.getElementById('editStatus').value,
            email: document.getElementById('editEmail').value,
            phone: document.getElementById('editPhone').value,
            nationality: document.getElementById('editNationality').value,
            address: document.getElementById('editAddress').value,
            bio: document.getElementById('editBio').value
        };
        
        localStorage.setItem('biodata', JSON.stringify(biodata));
        this.updateBiodataDisplay();
        this.showToast('Biodata saved successfully!', 'success');
    }

    resetBiodata() {
        const defaultBiodata = {
            name: 'Zahra Aulia Jamil',
            birth: 'Magetan, 5 November 2007',
            status: 'student',
            email: 'zahra@email.com',
            phone: '+62 812 3456 7890',
            nationality: 'Indonesian',
            address: 'Magetan, East Java, Indonesia',
            bio: 'A passionate student with a deep interest in art and design. Currently pursuing education while developing creative skills through various projects and collaborations.'
        };
        
        // Update form values
        document.getElementById('editName').value = defaultBiodata.name;
        document.getElementById('editBirth').value = defaultBiodata.birth;
        document.getElementById('editStatus').value = defaultBiodata.status;
        document.getElementById('editEmail').value = defaultBiodata.email;
        document.getElementById('editPhone').value = defaultBiodata.phone;
        document.getElementById('editNationality').value = defaultBiodata.nationality;
        document.getElementById('editAddress').value = defaultBiodata.address;
        document.getElementById('editBio').value = defaultBiodata.bio;
        
        this.showToast('Biodata reset to default', 'info');
    }

    loadEducationItems() {
        const savedEducation = localStorage.getItem('education');
        if (savedEducation) {
            this.educationItems = JSON.parse(savedEducation);
            this.renderEducationItems();
        } else {
            // Load default education
            this.educationItems = [
                {
                    id: '1',
                    institution: 'TKIT Arrohmah Magetan',
                    level: 'elementary',
                    year: '2010-2012',
                    description: 'Pendidikan anak usia dini'
                },
                {
                    id: '2',
                    institution: 'SDIT Arrohmah Magetan',
                    level: 'elementary',
                    year: '2012-2018',
                    description: 'Sekolah dasar dengan kurikulum terpadu'
                },
                {
                    id: '3',
                    institution: 'SMP Muhammadiyah 1 Magetan',
                    level: 'middle',
                    year: '2018-2021',
                    description: 'Sekolah menengah pertama'
                },
                {
                    id: '4',
                    institution: 'SMAN 1 Magetan',
                    level: 'high',
                    year: '2021-2024',
                    description: 'Sekolah menengah atas jurusan IPA'
                }
            ];
            this.renderEducationItems();
        }
    }

    renderEducationItems() {
        const timeline = document.querySelector('.timeline');
        if (!timeline) return;
        
        timeline.innerHTML = '';
        
        this.educationItems.forEach((item, index) => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.innerHTML = `
                <div class="timeline-content">
                    <h3 class="timeline-title">${item.institution}</h3>
                    <p class="timeline-year">${item.year}</p>
                    <p class="timeline-description">${item.description}</p>
                    ${this.isEditMode ? `<button class="delete-btn" onclick="app.deleteEducationItem('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>` : ''}
                </div>
            `;
            timeline.appendChild(timelineItem);
        });
    }

    addEducationItem() {
        const institution = document.getElementById('eduInstitution').value;
        const level = document.getElementById('eduLevel').value;
        const year = document.getElementById('eduYear').value;
        const description = document.getElementById('eduDescription').value;
        
        if (!institution || !year) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        const newItem = {
            id: Date.now().toString(),
            institution,
            level,
            year,
            description: description || 'No description provided'
        };
        
        this.educationItems.push(newItem);
        this.saveEducationItems();
        this.renderEducationItems();
        
        // Reset form
        document.getElementById('addEducationForm').reset();
        
        this.showToast('Education item added successfully!', 'success');
    }

    deleteEducationItem(id) {
        this.educationItems = this.educationItems.filter(item => item.id !== id);
        this.saveEducationItems();
        this.renderEducationItems();
        this.showToast('Education item deleted', 'success');
    }

    saveEducationItems() {
        localStorage.setItem('education', JSON.stringify(this.educationItems));
    }

    loadPortfolioItems() {
        const savedPortfolio = localStorage.getItem('portfolio');
        if (savedPortfolio) {
            this.portfolioItems = JSON.parse(savedPortfolio);
            this.renderPortfolioItems();
        }
    }

    renderPortfolioItems() {
        const portfolioGrid = document.getElementById('portfolioGrid');
        if (!portfolioGrid) return;
        
        portfolioGrid.innerHTML = '';
        
        this.portfolioItems.forEach(item => {
            const portfolioItem = document.createElement('div');
            portfolioItem.className = 'portfolio-item';
            portfolioItem.dataset.category = item.category;
            portfolioItem.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <div class="portfolio-content">
                    <span class="portfolio-category">${item.category}</span>
                    <h3 class="portfolio-title">${item.title}</h3>
                    <p class="portfolio-description">${item.description}</p>
                </div>
                ${this.isEditMode ? `<button class="delete-btn" onclick="app.deletePortfolioItem('${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>` : ''}
            `;
            portfolioGrid.appendChild(portfolioItem);
        });
    }

    addPortfolioItem() {
        const title = document.getElementById('projectTitle').value;
        const category = document.getElementById('projectCategory').value;
        const description = document.getElementById('projectDescription').value;
        const imageInput = document.getElementById('projectImage');
        
        if (!title || !description || !imageInput.files[0]) {
            this.showToast('Please fill in all fields and upload an image', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const newItem = {
                id: Date.now().toString(),
                title,
                category,
                description,
                image: e.target.result
            };
            
            this.portfolioItems.push(newItem);
            this.savePortfolioItems();
            this.renderPortfolioItems();
            
            // Reset form
            document.getElementById('addPortfolioForm').reset();
            document.getElementById('projectFileInfo').textContent = '';
            
            this.showToast('Portfolio item added successfully!', 'success');
        };
        
        reader.readAsDataURL(imageInput.files[0]);
    }

    deletePortfolioItem(id) {
        this.portfolioItems = this.portfolioItems.filter(item => item.id !== id);
        this.savePortfolioItems();
        this.renderPortfolioItems();
        this.showToast('Portfolio item deleted', 'success');
    }

    savePortfolioItems() {
        localStorage.setItem('portfolio', JSON.stringify(this.portfolioItems));
    }

    loadGalleryItems() {
        const savedGallery = localStorage.getItem('gallery');
        if (savedGallery) {
            this.galleryItems = JSON.parse(savedGallery);
            this.renderGalleryItems();
        }
    }

    renderGalleryItems() {
        const galleryGrid = document.getElementById('galleryGrid');
        if (!galleryGrid) return;
        
        galleryGrid.innerHTML = '';
        
        this.galleryItems.forEach(item => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.dataset.category = item.category;
            galleryItem.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <div class="gallery-overlay">
                    <h3 class="gallery-title">${item.title}</h3>
                    <span class="gallery-category">${item.category}</span>
                </div>
                ${this.isEditMode ? `<button class="delete-btn" onclick="app.deleteGalleryItem('${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>` : ''}
            `;
            galleryGrid.appendChild(galleryItem);
        });
    }

    addGalleryItem(imageData) {
        const newItem = {
            id: Date.now().toString(),
            title: imageData.title || 'Untitled',
            category: imageData.category || 'uploads',
            image: imageData.src
        };
        
        this.galleryItems.push(newItem);
        this.saveGalleryItems();
        this.renderGalleryItems();
        
        this.showToast('Image added to gallery!', 'success');
    }

    deleteGalleryItem(id) {
        this.galleryItems = this.galleryItems.filter(item => item.id !== id);
        this.saveGalleryItems();
        this.renderGalleryItems();
        this.showToast('Gallery item deleted', 'success');
    }

    saveGalleryItems() {
        localStorage.setItem('gallery', JSON.stringify(this.galleryItems));
    }

    loadSketchData() {
        const savedSketch = localStorage.getItem('sketch');
        if (savedSketch) {
            this.sketchData = JSON.parse(savedSketch);
            this.renderSketchData();
        } else {
            // Default sketch data
            this.sketchData = {
                hobbies: [
                    {
                        icon: 'fas fa-paint-brush',
                        title: 'Digital Art',
                        description: 'Creating illustrations and digital paintings using Procreate and Photoshop.'
                    },
                    {
                        icon: 'fas fa-camera',
                        title: 'Photography',
                        description: 'Capturing moments and scenes, especially nature and urban landscapes.'
                    },
                    {
                        icon: 'fas fa-book',
                        title: 'Reading',
                        description: 'Enjoying fiction, art books, and design literature.'
                    }
                ],
                favorites: [
                    {
                        icon: 'fas fa-film',
                        title: 'Studio Ghibli Movies',
                        description: 'Spirited Away, Howl\'s Moving Castle, My Neighbor Totoro'
                    },
                    {
                        icon: 'fas fa-music',
                        title: 'Music Genres',
                        description: 'Indie Folk, Lo-Fi, Classical, Jazz'
                    },
                    {
                        icon: 'fas fa-utensils',
                        title: 'Food',
                        description: 'Indonesian cuisine, Japanese ramen, Italian pasta'
                    }
                ]
            };
            this.renderSketchData();
        }
    }

    renderSketchData() {
        const sketchContent = document.querySelector('.sketch-content');
        if (!sketchContent) return;
        
        sketchContent.innerHTML = '';
        
        // Render active tab
        const activeTab = document.querySelector('.sketch-tab.active');
        if (activeTab) {
            const tab = activeTab.dataset.tab;
            this.renderSketchTab(tab);
        }
    }

    renderSketchTab(tab) {
        const sketchContent = document.querySelector('.sketch-content');
        if (!sketchContent || !this.sketchData[tab]) return;
        
        const items = this.sketchData[tab];
        let html = '<div class="sketch-items">';
        
        items.forEach(item => {
            html += `
                <div class="sketch-item">
                    <div class="sketch-item-icon">
                        <i class="${item.icon}"></i>
                    </div>
                    <div class="sketch-item-content">
                        <h3>${item.title}</h3>
                        <p>${item.description}</p>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        
        if (this.isEditMode) {
            html += `
                <div class="sketch-actions">
                    <button class="btn btn-primary" onclick="app.editSketchTab('${tab}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-outline" onclick="app.addSketchItem('${tab}')">
                        <i class="fas fa-plus"></i> Add Item
                    </button>
                </div>
            `;
        }
        
        sketchContent.innerHTML = html;
    }

    loadSettings() {
        const savedSettings = localStorage.getItem('settings');
        if (savedSettings) {
            this.settings = JSON.parse(savedSettings);
            this.applySettings();
        }
    }

    saveSettings() {
        const settings = {
            theme: document.getElementById('themeSetting').value,
            colorScheme: document.getElementById('colorScheme').value,
            privacy: document.getElementById('privacySetting').value,
            notifications: document.getElementById('notifications').checked,
            autoSave: document.getElementById('autoSave').checked,
            backupFrequency: document.getElementById('backupFrequency').value,
            animationSpeed: document.getElementById('animationSpeed').value,
            cacheSize: document.getElementById('cacheSize').value
        };
        
        this.settings = settings;
        localStorage.setItem('settings', JSON.stringify(settings));
        this.applySettings();
        this.showToast('Settings saved successfully!', 'success');
    }

    applySettings() {
        // Apply theme
        if (this.settings.theme === 'dark') {
            document.body.classList.add('dark-mode');
        } else if (this.settings.theme === 'light') {
            document.body.classList.remove('dark-mode');
        } else {
            // Auto mode - detect system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                document.body.classList.add('dark-mode');
            } else {
                document.body.classList.remove('dark-mode');
            }
        }
        
        // Apply animation speed
        const speed = this.settings.animationSpeed || 'normal';
        document.documentElement.style.setProperty('--transition-normal', speed === 'slow' ? '450ms ease' : 
                                                              speed === 'fast' ? '150ms ease' : 
                                                              speed === 'none' ? '0ms' : '250ms ease');
    }

    setupFileUploads() {
        // Profile image upload
        const profileFileInput = document.createElement('input');
        profileFileInput.type = 'file';
        profileFileInput.accept = 'image/*';
        profileFileInput.style.display = 'none';
        document.body.appendChild(profileFileInput);
        
        document.getElementById('imageUploadOverlay').addEventListener('click', () => {
            profileFileInput.click();
        });
        
        profileFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.uploadProfileImage(file);
            }
        });
        
        // Portfolio image upload
        const portfolioUploadArea = document.getElementById('projectUploadArea');
        const portfolioFileInput = document.getElementById('projectImage');
        
        if (portfolioUploadArea) {
            portfolioUploadArea.addEventListener('click', () => {
                portfolioFileInput.click();
            });
            
            portfolioFileInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    const fileName = e.target.files[0].name;
                    document.getElementById('projectFileInfo').textContent = fileName;
                }
            });
        }
        
        // Gallery upload
        const galleryUploadZone = document.getElementById('galleryUploadZone');
        const galleryFileInput = document.getElementById('galleryFileInput');
        
        if (galleryUploadZone) {
            galleryUploadZone.addEventListener('click', () => {
                galleryFileInput.click();
            });
            
            galleryFileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files);
                files.forEach(file => {
                    this.uploadGalleryImage(file);
                });
            });
        }
        
        // Contact file upload
        const contactUploadArea = document.getElementById('contactUploadArea');
        const contactFileInput = document.getElementById('contactFile');
        
        if (contactUploadArea) {
            contactUploadArea.addEventListener('click', () => {
                contactFileInput.click();
            });
        }
    }

    setupDragAndDrop() {
        const galleryUploadZone = document.getElementById('galleryUploadZone');
        
        if (galleryUploadZone) {
            galleryUploadZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                galleryUploadZone.classList.add('dragover');
            });
            
            galleryUploadZone.addEventListener('dragleave', () => {
                galleryUploadZone.classList.remove('dragover');
            });
            
            galleryUploadZone.addEventListener('drop', (e) => {
                e.preventDefault();
                galleryUploadZone.classList.remove('dragover');
                
                const files = Array.from(e.dataTransfer.files);
                files.forEach(file => {
                    if (file.type.startsWith('image/')) {
                        this.uploadGalleryImage(file);
                    } else {
                        this.showToast(`Unsupported file type: ${file.name}`, 'warning');
                    }
                });
            });
        }
    }

    uploadProfileImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('profileImage').src = e.target.result;
            localStorage.setItem('profileImage', e.target.result);
            this.showToast('Profile image updated successfully!', 'success');
        };
        reader.readAsDataURL(file);
    }

    uploadGalleryImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.addGalleryItem({
                src: e.target.result,
                title: file.name,
                category: 'uploads'
            });
        };
        reader.readAsDataURL(file);
    }

    showImageUploadModal() {
        const modal = document.getElementById('uploadModal');
        if (!modal) return;
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-camera"></i> Upload Profile Photo</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="upload-options">
                        <div class="upload-option" id="uploadFromDeviceBtn">
                            <i class="fas fa-folder-open"></i>
                            <h4>From Device</h4>
                            <p>Choose from your computer or phone</p>
                        </div>
                        <div class="upload-option" id="uploadFromDriveBtn">
                            <i class="fab fa-google-drive"></i>
                            <h4>Google Drive</h4>
                            <p>Select from Google Drive</p>
                        </div>
                        <div class="upload-option" id="uploadFromURLBtn">
                            <i class="fas fa-link"></i>
                            <h4>From URL</h4>
                            <p>Enter image URL</p>
                        </div>
                    </div>
                    <div class="url-upload-form" style="display: none;">
                        <div class="form-group">
                            <label for="imageUrl">Image URL</label>
                            <input type="text" id="imageUrl" placeholder="https://example.com/image.jpg">
                        </div>
                        <button id="loadImageUrl" class="btn btn-primary">Load Image</button>
                    </div>
                </div>
            </div>
        `;
        
        modal.classList.add('active');
        
        // Add event listeners
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.classList.remove('active');
        });
        
        modal.querySelector('#uploadFromDeviceBtn').addEventListener('click', () => {
            document.querySelector('input[type="file"]').click();
            modal.classList.remove('active');
        });
        
        modal.querySelector('#uploadFromURLBtn').addEventListener('click', () => {
            modal.querySelector('.url-upload-form').style.display = 'block';
        });
        
        modal.querySelector('#loadImageUrl').addEventListener('click', () => {
            const url = modal.querySelector('#imageUrl').value;
            if (url) {
                document.getElementById('profileImage').src = url;
                localStorage.setItem('profileImage', url);
                this.showToast('Profile image updated!', 'success');
                modal.classList.remove('active');
            }
        });
    }

    showURLUploadModal() {
        const modal = document.getElementById('uploadModal');
        if (!modal) return;
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-link"></i> Upload from URL</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="galleryImageUrl">Image URL</label>
                        <input type="text" id="galleryImageUrl" placeholder="https://example.com/image.jpg">
                    </div>
                    <div class="form-group">
                        <label for="imageTitle">Title</label>
                        <input type="text" id="imageTitle" placeholder="My Artwork">
                    </div>
                    <div class="form-group">
                        <label for="imageCategory">Category</label>
                        <select id="imageCategory">
                            <option value="artwork">Artwork</option>
                            <option value="photos">Photos</option>
                            <option value="sketches">Sketches</option>
                            <option value="designs">Designs</option>
                        </select>
                    </div>
                    <button id="addUrlImage" class="btn btn-primary full-width">Add to Gallery</button>
                </div>
            </div>
        `;
        
        modal.classList.add('active');
        
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.classList.remove('active');
        });
        
        modal.querySelector('#addUrlImage').addEventListener('click', () => {
            const url = modal.querySelector('#galleryImageUrl').value;
            const title = modal.querySelector('#imageTitle').value;
            const category = modal.querySelector('#imageCategory').value;
            
            if (url) {
                this.addGalleryItem({
                    src: url,
                    title: title || 'Untitled',
                    category: category
                });
                modal.classList.remove('active');
            }
        });
    }

    initFilterButtons() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.dataset.filter;
                
                // Update active button
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Filter portfolio items
                document.querySelectorAll('.portfolio-item').forEach(item => {
                    if (filter === 'all' || item.dataset.category === filter) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
    }

    initGalleryFilter() {
        const galleryButtons = document.querySelectorAll('.gallery-btn');
        galleryButtons.forEach(button => {
            button.addEventListener('click', () => {
                const gallery = button.dataset.gallery;
                
                // Update active button
                galleryButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Filter gallery items
                document.querySelectorAll('.gallery-item').forEach(item => {
                    if (gallery === 'all' || item.dataset.category === gallery) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
    }

    initSketchTabs() {
        const sketchTabs = document.querySelectorAll('.sketch-tab');
        sketchTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab;
                
                // Update active tab
                sketchTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // Load tab content
                this.renderSketchTab(tabId);
            });
        });
    }

    sendContactMessage() {
        const name = document.getElementById('contactName').value;
        const email = document.getElementById('contactEmail').value;
        const subject = document.getElementById('contactSubject').value;
        const message = document.getElementById('contactMessage').value;
        
        if (!name || !email || !subject || !message) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        // Simulate sending message
        setTimeout(() => {
            this.showToast('Message sent successfully!', 'success');
            document.getElementById('contactForm').reset();
        }, 1000);
    }

    downloadCV() {
        // Create CV content
        const biodata = JSON.parse(localStorage.getItem('biodata') || '{}');
        const education = JSON.parse(localStorage.getItem('education') || '[]');
        const portfolio = JSON.parse(localStorage.getItem('portfolio') || '[]');
        
        let cvContent = `
            ZEARA'S PORTFOLIO - CURRICULUM VITAE
            ======================================
            
            PERSONAL INFORMATION
            --------------------
            Name: ${biodata.name || 'Zahra Aulia Jamil'}
            Birth Date & Place: ${biodata.birth || 'Magetan, 5 November 2007'}
            Status: ${biodata.status || 'Student'}
            Email: ${biodata.email || 'zahra@email.com'}
            Phone: ${biodata.phone || '+62 812 3456 7890'}
            Nationality: ${biodata.nationality || 'Indonesian'}
            Address: ${biodata.address || 'Magetan, East Java, Indonesia'}
            
            BIOGRAPHY
            ---------
            ${biodata.bio || 'A passionate student with a deep interest in art and design.'}
            
            EDUCATION
            ---------
        `;
        
        education.forEach((edu, index) => {
            cvContent += `
            ${index + 1}. ${edu.institution}
               Year: ${edu.year}
               Description: ${edu.description}
            `;
        });
        
        cvContent += `
            PORTFOLIO
            ---------
        `;
        
        portfolio.forEach((item, index) => {
            cvContent += `
            ${index + 1}. ${item.title}
               Category: ${item.category}
               Description: ${item.description}
            `;
        });
        
        cvContent += `
            
            Last updated: ${new Date().toLocaleDateString()}
            Generated from Zeara's Portfolio Website
        `;
        
        // Create download link
        const blob = new Blob([cvContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Zeara_CV_${new Date().getFullYear()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('CV downloaded successfully!', 'success');
    }

    enableSortable() {
        // This would implement drag and drop sorting
        // For now, we'll just show a message
        this.showToast('Drag and drop enabled for editing', 'info');
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        toast.innerHTML = `
            <i class="${icons[type] || 'fas fa-info-circle'}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Remove toast after 5 seconds
        setTimeout(() => {
            toast.remove();
        }, 5000);
    }

    hidePreloader() {
        setTimeout(() => {
            const preloader = document.querySelector('.preloader');
            if (preloader) {
                preloader.classList.add('hidden');
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 500);
            }
        }, 1000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ZearaPortfolio();
    
    // Handle click outside of modals
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // Handle click outside of language dropdown
    document.addEventListener('click', (e) => {
        const languageSelector = document.querySelector('.language-selector');
        if (languageSelector && !languageSelector.contains(e.target)) {
            const dropdown = document.getElementById('languageDropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        }
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + E for edit mode
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            window.app.toggleEditMode();
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
            document.getElementById('mobileNav').classList.remove('active');
        }
    });
    
    // Add smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            if (this.getAttribute('href') === '#') return;
            
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 70,
                    behavior: 'smooth'
                });
            }
        });
    });
});