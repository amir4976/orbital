
export const profile = {
    isSample: false,
    name: 'Amir H. Ahmadi',
    role: 'Creative Developer',
    email: '',
    links: [
        { label: 'GitHub', url: 'https://github.com/amir4976' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/amir4976/' },
        { label: 'Instagram', url: 'https://www.instagram.com/ahmadi.amir.h/' }
    ]
}

export default {
    nexus: {
        name: 'NEXUS',
        description: 'Introduction, identity and philosophy.',
        title: 'Who is flying this ship',

        sections: [
            {
                label: 'About me',
                type: 'text',
                paragraphs: [
                    'I am Amir, a creative developer passionate about building interactive experiences, immersive digital worlds and meaningful web applications.',
                    'My journey started with web development and gradually expanded into real-time 3D, game development and backend engineering. I enjoy turning ambitious ideas into working experiences, learning through experimentation and understanding how things work under the hood.',
                    'I believe the web can be more than pages and interfaces. It can be a place to explore, interact and experience something unexpected.'
                ]
            },
            {
                label: 'Identity',
                type: 'facts',
                items: [
                    ['Focus', 'Creative Development & Interactive 3D'],
                    ['Core Tools', 'JavaScript, Three.js, React & Node.js'],
                    ['Approach', 'Learn, experiment, build and improve'],
                    ['Currently', 'Building immersive web experiences'],
                    ['Available for', 'Creative projects & web development opportunities']
                ]
            },
            {
                label: 'Philosophy',
                type: 'text',
                paragraphs: [
                    'I do not want to build things just because they look impressive. I want to create experiences that feel alive, work smoothly and leave an impression.',
                    'Explore beyond the obvious. Understand the fundamentals. Build with curiosity.'
                ]
            }
        ]
    },

    forge: {
        name: 'FORGE',
        description: 'Projects, games and experiments.',
        title: 'Things built in the forge',

        sections: [
            {
                label: 'Featured Projects',
                type: 'projects',
                items: [
                    {
                        title: 'ORBITAL — Beyond the Horizon',
                        category: 'Interactive 3D Portfolio',
                        summary: 'An interactive space exploration portfolio built with Three.js. Pilot a spaceship, explore a solar system, switch between cockpit and third-person cameras, and discover projects through an immersive game-like experience.',
                        tags: ['Three.js', 'GLSL', 'WebGL', 'Vite', 'Game Development'],
                        url: ''
                    },
                    {
                        title: 'Ocean Explorer',
                        category: 'Three.js Experience',
                        summary: 'A low-poly ocean exploration experience featuring a controllable fishing boat, an endless ocean, dynamic sky, islands, water interactions and atmospheric audio.',
                        tags: ['Three.js', 'GLSL', 'Physics', '3D Graphics'],
                        url: ''
                    },
                    {
                        title: 'NIEO Social',
                        category: 'Full-Stack Web Application',
                        summary: 'A social platform backend with authentication, user profiles, posts, following and real-time direct messaging. Built while exploring scalable API architecture and real-time communication.',
                        tags: ['Node.js', 'Express', 'TypeScript', 'PostgreSQL', 'Prisma', 'Socket.IO'],
                        url: ''
                    },
                    {
                        title: 'Sail & Lantern',
                        category: 'Game Experiment',
                        summary: 'A low-poly sea adventure concept where players sail, explore, interact with characters and complete quests in an atmospheric world.',
                        tags: ['Three.js', 'Game Design', 'Interactive 3D'],
                        url: ''
                    },

                ]
            }
        ]
    },

    archive: {
        name: 'ARCHIVE',
        description: 'Skills, technologies and experience.',
        title: 'Records of the journey',

        sections: [
            {
                label: 'Skills',
                type: 'groups',
                items: [
                    [
                        'Languages',
                        ['JavaScript', 'TypeScript', 'Python', 'HTML', 'CSS']
                    ],
                    [
                        'Frontend',
                        ['React', 'Next.js', 'Tailwind CSS', 'Vite']
                    ],
                    [
                        '3D & Graphics',
                        ['Three.js', 'WebGL', 'GLSL', '3D Mathematics']
                    ],
                    [
                        'Backend',
                        ['Node.js', 'Express', 'REST APIs', 'Socket.IO']
                    ],
                    [
                        'Database & Tools',
                        ['PostgreSQL', 'Prisma', 'Git', 'GitHub']
                    ],
                    [
                        'Development Practices',
                        [
                            'Object-Oriented Programming',
                            'Modular Architecture',
                            'Performance Optimization',
                            'Real-Time Systems',
                            'Problem Solving'
                        ]
                    ]
                ]
            },
            {
                label: 'Learning Journey',
                type: 'timeline',
                items: [
                    [
                        'Beginning',
                        'Discovering Web Development',
                        'Started exploring programming and the fundamentals of building websites and interactive interfaces.'
                    ],
                    [
                        'Next Chapter',
                        'Frontend Development',
                        'Moved deeper into JavaScript, React and modern frontend architecture, building practical projects along the way.'
                    ],
                    [
                        'Going 3D',
                        'Entering Real-Time Worlds',
                        'Discovered Three.js and started experimenting with 3D environments, shaders, procedural systems and interactive experiences.'
                    ],
                    [
                        'Expanding the System',
                        'Backend & Real-Time Development',
                        'Started building APIs, authentication systems, databases and real-time communication with Node.js and Socket.IO.'
                    ],
                    [
                        'Today',
                        'Building Beyond the Screen',
                        'Combining creative development, full-stack engineering and game-inspired interaction into larger personal projects.'
                    ]
                ]
            },
            {
                label: 'Experience',
                type: 'timeline',
                items: [
                    [
                        'Independent',
                        'Self-Directed Developer',
                        'Developing personal projects, learning new technologies through hands-on implementation and exploring creative approaches to software development.'
                    ],
                    [
                        'Ongoing',
                        'Independent Project Development',
                        'Designing and building interactive 3D experiences, web applications and experimental software from concept to implementation.'
                    ]
                ]
            }
        ]
    },

    signal: {
        name: 'SIGNAL',
        description: 'Contact and communication.',
        title: 'Open a channel',
        sections: [
            {
                label: 'Contact',
                type: 'contact',
                paragraphs: [
                    'Have an interesting idea, a creative project or an opportunity to build something together?',
                    'I am always interested in exploring new challenges, exchanging ideas and connecting with people who enjoy creating things that are a little different.'
                ]
            }
        ]
    },

    frontier: {
        name: 'FRONTIER',
        description: 'Future projects and research.',
        title: 'Beyond the charted system',

        sections: [
            {
                label: 'Upcoming',
                type: 'timeline',
                items: [
                    [
                        'Now',
                        'ORBITAL Expansion',
                        'Adding more spacecraft, unique flight experiences, interactive systems and new places to discover.'
                    ],
                    [
                        'Exploration',
                        'Advanced 3D Experiences',
                        'Experimenting with procedural environments, immersive interfaces, shaders and more efficient real-time rendering.'
                    ],
                    [
                        'Next',
                        'Creative Game Development',
                        'Exploring original game worlds, memorable characters, meaningful mechanics and atmospheric storytelling.'
                    ],
                    [
                        'Future',
                        'Building Something Bigger',
                        'Combining web technologies, 3D graphics and interactive systems into ambitious independent projects.'
                    ]
                ]
            },
            {
                label: 'Research',
                type: 'text',
                paragraphs: [
                    'Real-time rendering, procedural generation, shader programming, interactive 3D interfaces, game systems and the architecture behind responsive web applications.',
                    'I am especially interested in finding better ways to combine technical performance with artistic direction.'
                ]
            },
            {
                label: 'Ambitions',
                type: 'text',
                paragraphs: [
                    'My goal is to become a developer who can move comfortably between engineering and creative design.',
                    'I want to build original products, contribute to meaningful projects and eventually create experiences that people remember long after they close the browser.',
                    'The journey is still in progress. There is a lot left to explore.'
                ]
            }
        ]
    }
}
