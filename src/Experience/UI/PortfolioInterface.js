import { profile } from '../Portfolio/PlanetData.js'

// Small DOM helper. Content is always inserted as text, never as HTML.
function el(tag, className, text)
{
    const node = document.createElement(tag)
    if(className) node.className = className
    if(text) node.textContent = text
    return node
}

function link(label, url)
{
    if(!/^(https?:|mailto:)/i.test(url)) return el('span', 'unset', `${label}: not set`)
    const anchor = el('a', 'action', label)
    anchor.href = url
    anchor.target = '_blank'
    anchor.rel = 'noopener noreferrer'
    return anchor
}

// One renderer per section type
const RENDERERS = {
    text: (section, body) => section.paragraphs.forEach((text) => body.append(el('p', '', text))),

    facts(section, body)
    {
        const list = el('dl', 'facts')
        for(const [term, value] of section.items) list.append(el('dt', '', term), el('dd', '', value))
        body.append(list)
    },

    projects(section, body)
    {
        const filters = el('div', 'filters')
        const grid = el('div', 'cards')
        const cards = section.items.map((project) =>
        {
            const card = el('article', 'card')
            const tags = el('div', 'tags')
            project.tags.forEach((tag) => tags.append(el('span', '', tag)))
            card.append(el('small', '', project.category), el('h3', '', project.title), el('p', '', project.summary), tags, link('Open project', project.url))
            grid.append(card)
            return { card, category: project.category }
        })
        for(const name of ['All', ...new Set(section.items.map((p) => p.category))])
        {
            const button = el('button', name === 'All' ? 'active' : '', name)
            button.type = 'button'
            button.addEventListener('click', () =>
            {
                for(const other of filters.children) other.classList.toggle('active', other === button)
                for(const { card, category } of cards) card.hidden = name !== 'All' && category !== name
            })
            filters.append(button)
        }
        body.append(filters, grid)
    },

    groups(section, body)
    {
        for(const [title, items] of section.items)
        {
            const tags = el('div', 'tags large')
            items.forEach((item) => tags.append(el('span', '', item)))
            body.append(el('h3', '', title), tags)
        }
    },

    timeline(section, body)
    {
        const list = el('ol', 'timeline')
        for(const [when, title, text] of section.items)
        {
            const item = el('li')
            item.append(el('small', '', when), el('h3', '', title), el('p', '', text))
            list.append(item)
        }
        body.append(list)
    },

    contact(section, body)
    {
        RENDERERS.text(section, body)
        const row = el('div', 'contact-row')
        if(profile.email)
        {
            const copy = el('button', 'action', 'Copy address')
            copy.type = 'button'
            copy.addEventListener('click', async () =>
            {
                try { await navigator.clipboard.writeText(profile.email); copy.textContent = 'Copied' }
                catch { copy.textContent = 'Select the address to copy it' }
            })
            row.append(el('strong', 'email', profile.email), link('Send email', `mailto:${profile.email}`), copy)
        }
        else row.append(el('span', 'unset', 'Email: not set'))
        const links = el('div', 'contact-row')
        profile.links.forEach(({ label, url }) => links.append(link(label, url)))
        body.append(row, links)
    }
}

// The full-screen planet view. Each planet gets its own theme class.
export default class PortfolioInterface
{
    constructor(onClose)
    {
        this.root = document.querySelector('#portfolio')
        this.title = this.root.querySelector('[data-title]')
        this.kicker = this.root.querySelector('[data-kicker]')
        this.tabs = this.root.querySelector('[data-tabs]')
        this.body = this.root.querySelector('[data-body]')
        this.sample = this.root.querySelector('[data-sample]')
        this.close = this.root.querySelector('[data-close]')
        this.onClose = onClose
        this.close.addEventListener('click', onClose)
    }

    open(id, data)
    {
        this.root.className = `theme-${id}`
        this.root.style.setProperty('--accent', data.accent)
        this.kicker.textContent = `${data.name} · ${id === 'nexus' ? `${profile.name}, ${profile.role}` : data.description}`
        this.title.textContent = data.title
        this.sample.hidden = !profile.isSample
        this.tabs.replaceChildren()

        const show = (section, button) =>
        {
            for(const other of this.tabs.children) other.setAttribute('aria-selected', String(other === button))
            this.body.replaceChildren()
            RENDERERS[section.type](section, this.body)
            this.body.scrollTop = 0
        }
        data.sections.forEach((section, index) =>
        {
            const button = el('button', '', section.label)
            button.type = 'button'
            button.setAttribute('role', 'tab')
            button.addEventListener('click', () => show(section, button))
            this.tabs.append(button)
            if(index === 0) show(section, button)
        })
        this.root.hidden = false
        this.close.focus({ preventScroll: true })
    }

    hide()
    {
        this.root.hidden = true
        document.activeElement?.blur()
    }

    destroy()
    {
        this.close.removeEventListener('click', this.onClose)
        this.hide()
    }
}
