import type { ReactNode } from "react"
import type { OutputData } from "@editorjs/editorjs";
import { sanitizeEditorHtml } from "./sanitizeEditorHtml";

interface IHeaderData {
    text: string;
    level: 1 | 2 | 3 | 4 | 5 | 6;
}

type TListStyle = "ordered" | "unordered";
interface IListItem {
    content: string;
    items?: IListItem[];
}
interface IListData {
    style: TListStyle;
    items: IListItem[];
}

const renderParagraph = (key: string, text: string): ReactNode => {
    return <p key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(text)}} />
}

const renderHeader = (key: string, data: IHeaderData): ReactNode => {
    const level = data.level;
    switch(level) {
        case 1: 
            return <h1 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        case 2: 
            return <h2 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        case 3: 
            return <h3 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        case 4: 
            return <h4 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        case 5: 
            return <h5 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        case 6: 
            return <h6 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        default: 
            return <h2 key={key} dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(data.text)}}/>;
        }
};

const renderList = (key: string | undefined, items: IListItem[], style: TListStyle): ReactNode => {
    const listItems = items.map((item, index) => {
        const nestedItems = item.items ?? [];
        return (
            <li key={index}>
                <span dangerouslySetInnerHTML={{__html: sanitizeEditorHtml(item.content)}}/>
                {nestedItems.length > 0 && renderList(undefined, nestedItems, style)}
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


export const editorJSRenderer = (data: OutputData): ReactNode[] => {
    const blocks = data.blocks;
    const output = blocks.map((block, index) => {
        const key = block.id ?? `${block.type}-${index}`;
        if (block.type === 'paragraph') {
            return renderParagraph(key, block.data.text);
        }
        if (block.type === 'header') {
            return renderHeader(key, block.data as IHeaderData);
        }
        if (block.type === 'list') {
            const blockData = block.data as IListData;
            return renderList(key, blockData.items, blockData.style);
        }
        return null;
    })
    return output;
};