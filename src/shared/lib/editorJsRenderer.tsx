import type { ReactNode } from "react"
import type { TEditorContent } from "@/shared/models/editor.validators";
import { sanitizeEditorHtml } from "./sanitizeEditorHtml";

type THeaderLevels = 1 | 2 | 3 | 4 | 5 | 6;

interface IListItem {
    content: string;
    items?: IListItem[];
}

type TListStyles = 'ordered' | 'unordered';

const renderParagraph = (key: string, text: string): ReactNode => {
    return <p key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}} />
}

const renderHeader = (key: string, text: string, level: THeaderLevels): ReactNode => {
    switch(level) {
        case 1: 
            return <h1 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        case 2: 
            return <h2 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        case 3: 
            return <h3 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        case 4: 
            return <h4 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        case 5: 
            return <h5 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        case 6: 
            return <h6 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        default: 
            return <h2 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}}/>;
        }
};

const renderList = (items: IListItem[], style: TListStyles, key?: string): ReactNode => {
    const listItems = items.map((item, index) => {
        const nestedItems = item.items ?? [];
        return (
            <li key={index}>
                <span dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(item.content)}}/>
                {nestedItems.length > 0 && renderList(nestedItems, style)}
            </li>
        )
    });
    if (style === 'unordered') {
        return <ul key={key}>{listItems}</ul>;
    }
    if (style === 'ordered') {
        return <ol key={key}>{listItems}</ol>
    }

    return null;
}


export const editorJSRenderer = (data: TEditorContent): ReactNode[] => {
    const blocks = data.blocks;
    const output = blocks.map((block, index) => {
        const key = block.id ?? `${block.type}-${index}`;
        if (block.type === 'paragraph') {
            return renderParagraph(key, block.data.text);
        }
        if (block.type === 'header') {
            return renderHeader(key, block.data.text, block.data.level);
        }
        if (block.type === 'list') {
            const { items, style } = block.data;
            if (style === 'ordered' || style === 'unordered') {
                return renderList(items, style, key);
            }
        }
        return null;
    })
    return output;
};