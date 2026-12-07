import type {ReactElement} from 'react'

export type Project = {
    readonly name: string;
    readonly desc: string;
    readonly usable: boolean;
    readonly route: string;
}

export type Contact = {
    readonly name: string,
    readonly ref: string,
    readonly icon: ReactElement,
}